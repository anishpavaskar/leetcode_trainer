import { supabase } from './supabaseClient';
import { getSessions, getDiagnosticProfile, saveDiagnosticProfile, getStudyPlans, saveStudyPlan } from './storage';
import type { Session, StudyPlan } from '../types';

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'error';

// ---- Push to cloud ----

export async function pushSessionsToCloud(userId: string): Promise<void> {
  if (!supabase) return;
  const sessions = getSessions();
  if (sessions.length === 0) return;

  // Upsert each session
  const rows = sessions.map(s => ({
    user_id: userId,
    session_id: s.sessionId,
    session_data: s,
  }));

  const { error } = await supabase
    .from('user_sessions')
    .upsert(rows, { onConflict: 'user_id,session_id' });

  if (error) throw new Error(`Session sync failed: ${error.message}`);
}

export async function pushEloToCloud(userId: string): Promise<void> {
  if (!supabase) return;
  const raw = localStorage.getItem('recurse-elo-system');
  if (!raw) return;

  const { error } = await supabase
    .from('user_elo')
    .upsert({
      user_id: userId,
      elo_data: JSON.parse(raw),
      updated_at: new Date().toISOString(),
    });

  if (error) throw new Error(`Elo sync failed: ${error.message}`);
}

export async function pushProfileToCloud(userId: string): Promise<void> {
  if (!supabase) return;
  const profile = getDiagnosticProfile();
  if (!profile) return;

  const { error } = await supabase
    .from('user_profiles')
    .upsert({
      user_id: userId,
      profile_data: profile,
      updated_at: new Date().toISOString(),
    });

  if (error) throw new Error(`Profile sync failed: ${error.message}`);
}

export async function pushStudyPlansToCloud(userId: string): Promise<void> {
  if (!supabase) return;
  const plans = getStudyPlans();
  if (plans.length === 0) return;

  const rows = plans.map(p => ({
    user_id: userId,
    plan_id: p.planId,
    name: p.name,
    plan_data: p,
  }));

  const { error } = await supabase
    .from('user_study_plans')
    .upsert(rows, { onConflict: 'user_id,plan_id' });

  if (error) throw new Error(`Study plan sync failed: ${error.message}`);
}

/** Push everything to cloud */
export async function syncToCloud(userId: string): Promise<void> {
  await Promise.all([
    pushSessionsToCloud(userId),
    pushEloToCloud(userId),
    pushProfileToCloud(userId),
    pushStudyPlansToCloud(userId),
  ]);
}

// ---- Pull from cloud ----

export async function pullSessionsFromCloud(userId: string): Promise<Session[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('user_sessions')
    .select('session_data')
    .eq('user_id', userId);

  if (error) throw new Error(`Session pull failed: ${error.message}`);
  return (data || []).map(r => r.session_data as Session);
}

export async function pullEloFromCloud(userId: string): Promise<Record<string, unknown> | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('user_elo')
    .select('elo_data')
    .eq('user_id', userId)
    .single();

  if (error && error.code !== 'PGRST116') throw new Error(`Elo pull failed: ${error.message}`);
  return data?.elo_data ?? null;
}

export async function pullProfileFromCloud(userId: string): Promise<Record<string, unknown> | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('user_profiles')
    .select('profile_data')
    .eq('user_id', userId)
    .single();

  if (error && error.code !== 'PGRST116') throw new Error(`Profile pull failed: ${error.message}`);
  return data?.profile_data ?? null;
}

export async function pullStudyPlansFromCloud(userId: string): Promise<StudyPlan[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('user_study_plans')
    .select('plan_data')
    .eq('user_id', userId);

  if (error) throw new Error(`Study plan pull failed: ${error.message}`);
  return (data || []).map(r => r.plan_data as StudyPlan);
}

/** Pull everything from cloud into localStorage (cloud wins on conflict) */
export async function syncFromCloud(userId: string): Promise<{ sessions: number }> {
  const [cloudSessions, cloudElo, cloudProfile, cloudPlans] = await Promise.all([
    pullSessionsFromCloud(userId),
    pullEloFromCloud(userId),
    pullProfileFromCloud(userId),
    pullStudyPlansFromCloud(userId),
  ]);

  // Merge sessions: cloud wins for duplicates, keep unique locals
  const localSessions = getSessions();
  const cloudMap = new Map(cloudSessions.map(s => [s.sessionId, s]));
  const localOnly = localSessions.filter(s => !cloudMap.has(s.sessionId));
  const merged = [...cloudSessions, ...localOnly];
  localStorage.setItem('leetcode-trainer-sessions', JSON.stringify(merged));

  // Elo: cloud wins
  if (cloudElo) {
    localStorage.setItem('recurse-elo-system', JSON.stringify(cloudElo));
  }

  // Profile: cloud wins if newer
  if (cloudProfile) {
    const local = getDiagnosticProfile();
    const cloudUpdated = (cloudProfile as { updatedAt?: string }).updatedAt || '';
    const localUpdated = local?.updatedAt || '';
    if (!local || cloudUpdated >= localUpdated) {
      saveDiagnosticProfile(cloudProfile as unknown as Parameters<typeof saveDiagnosticProfile>[0]);
    }
  }

  // Study plans: cloud wins for duplicates, keep unique locals
  if (cloudPlans.length > 0) {
    const cloudPlanMap = new Map(cloudPlans.map(p => [p.planId, p]));
    const localPlans = getStudyPlans();
    const localOnlyPlans = localPlans.filter(p => !cloudPlanMap.has(p.planId));
    for (const p of [...cloudPlans, ...localOnlyPlans]) {
      saveStudyPlan(p);
    }
  }

  return { sessions: merged.length };
}
