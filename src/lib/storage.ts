import type { Session, ProblemAttempt, StudyPlan } from '../types';
import { getTelemetryEvents, mergeTelemetryEvents } from './telemetry';
import { ensureTutorDependency } from './tutorDependency';

const SESSIONS_KEY = 'leetcode-trainer-sessions';
const SETTINGS_KEY = 'leetcode-trainer-settings';
const STUDY_PLANS_KEY = 'recurse-study-plans';

export function getSessions(): Session[] {
  const raw = localStorage.getItem(SESSIONS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSession(session: Session): void {
  if (isStorageNearFull()) {
    console.warn('[storage] localStorage is near full (>4MB). Consider exporting data.');
  }
  const sessions = getSessions();
  const idx = sessions.findIndex(s => s.sessionId === session.sessionId);
  if (idx >= 0) {
    sessions[idx] = session;
  } else {
    sessions.push(session);
  }
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
}

export function getRecentSessions(count: number): Session[] {
  return getSessions().slice(-count);
}

export function getAllAttempts(): ProblemAttempt[] {
  return getSessions().flatMap(s => s.problems).map(ensureTutorDependency);
}

export function getApiKey(): string | null {
  const envKey = import.meta.env.VITE_ANTHROPIC_API_KEY;
  if (envKey && envKey !== 'your-api-key-here') return envKey;
  const settings = localStorage.getItem(SETTINGS_KEY);
  if (settings) {
    try {
      const parsed = JSON.parse(settings);
      return parsed.apiKey || null;
    } catch {
      return null;
    }
  }
  return null;
}

export function hasApiKey(): boolean {
  return getApiKey() !== null;
}

export function saveApiKey(key: string): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify({ apiKey: key }));
}

// Free trial tracking
const FREE_TRIAL_KEY = 'recurse-free-used';
const FREE_TRIAL_LIMIT = 3;

export function getFreeTrialUsed(): number {
  const raw = localStorage.getItem(FREE_TRIAL_KEY);
  if (!raw) return 0;
  const n = parseInt(raw, 10);
  return isNaN(n) ? 0 : n;
}

export function incrementFreeTrial(): void {
  localStorage.setItem(FREE_TRIAL_KEY, String(getFreeTrialUsed() + 1));
}

export function isFreeTrialExhausted(): boolean {
  return getFreeTrialUsed() >= FREE_TRIAL_LIMIT;
}

export function getFreeTrialRemaining(): number {
  return Math.max(0, FREE_TRIAL_LIMIT - getFreeTrialUsed());
}

const PROFILE_KEY = 'xray-profile';

export interface DiagnosticProfile {
  primaryBottleneck: string;
  evidence: string;
  patternWeaknesses: string[];
  improvementAreas: string;
  trajectory: 'improving' | 'flat' | 'declining';
  trajectoryDetail: string;
  confidence: 'low' | 'medium' | 'high';
  nextAction: string;
  problemCount: number;
  updatedAt: string;
}

export function getDiagnosticProfile(): DiagnosticProfile | null {
  const raw = localStorage.getItem(PROFILE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as DiagnosticProfile;
  } catch {
    return null;
  }
}

export function saveDiagnosticProfile(profile: DiagnosticProfile): void {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

/** Estimate localStorage usage in bytes */
export function getStorageUsageBytes(): number {
  let total = 0;
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key) {
      total += key.length + (localStorage.getItem(key)?.length || 0);
    }
  }
  return total * 2; // UTF-16 = 2 bytes per char
}

/** Returns true if storage is above 4MB (typical limit is 5MB) */
export function isStorageNearFull(): boolean {
  return getStorageUsageBytes() > 4 * 1024 * 1024;
}

/** Export all app data as a JSON string */
export function exportAllData(): string {
  let eloSystem = null;
  try {
    const raw = localStorage.getItem('recurse-elo-system');
    if (raw) eloSystem = JSON.parse(raw);
  } catch { /* ignore */ }

  return JSON.stringify({
    sessions: getSessions(),
    profile: getDiagnosticProfile(),
    eloSystem,
    telemetryEvents: getTelemetryEvents(),
    exportedAt: new Date().toISOString(),
  }, null, 2);
}

// --- Study Plans ---

export function getStudyPlans(): StudyPlan[] {
  const raw = localStorage.getItem(STUDY_PLANS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // Migrate old flat plans: ensure `days` array exists
    return parsed.map((p: StudyPlan & { days?: StudyPlan['days'] }) => ({
      ...p,
      days: Array.isArray(p.days) ? p.days : [],
      problems: Array.isArray(p.problems) ? p.problems : [],
    }));
  } catch {
    return [];
  }
}

export function saveStudyPlan(plan: StudyPlan): void {
  const plans = getStudyPlans();
  const idx = plans.findIndex(p => p.planId === plan.planId);
  if (idx >= 0) plans[idx] = plan;
  else plans.push(plan);
  localStorage.setItem(STUDY_PLANS_KEY, JSON.stringify(plans));
}

export function deleteStudyPlan(planId: string): void {
  const plans = getStudyPlans().filter(p => p.planId !== planId);
  localStorage.setItem(STUDY_PLANS_KEY, JSON.stringify(plans));
}

/** Mark a problem completed in both flat list and structured days */
export function markPlanProblemCompleted(planId: string, lcNumber: number): void {
  const plans = getStudyPlans();
  const plan = plans.find(p => p.planId === planId);
  if (!plan) return;
  // Flat list
  const flatProb = plan.problems.find(p => p.id === lcNumber);
  if (flatProb) flatProb.completed = true;
  // Structured days
  for (const day of plan.days) {
    for (const section of day.sections) {
      const prob = section.problems.find(p => p.id === lcNumber);
      if (prob) prob.completed = true;
    }
  }
  localStorage.setItem(STUDY_PLANS_KEY, JSON.stringify(plans));
}

/** Get all problems from a plan (structured or flat) */
export function getAllPlanProblems(plan: StudyPlan): StudyPlan['problems'] {
  if (plan.days.length > 0) {
    return plan.days.flatMap(d => d.sections.flatMap(s => s.problems));
  }
  return plan.problems;
}

/** Import data from a JSON export, merging with existing data. Returns count of new sessions and problems. */
export function importData(json: string): { sessions: number; problems: number } {
  const data = JSON.parse(json);
  if (!data || !Array.isArray(data.sessions)) {
    throw new Error('Invalid Recurse export file');
  }

  const existing = getSessions();
  const existingIds = new Set(existing.map(s => s.sessionId));

  const newSessions: Session[] = [];
  for (const s of data.sessions) {
    if (!s.sessionId || !Array.isArray(s.problems)) continue;
    if (existingIds.has(s.sessionId)) continue;
    newSessions.push(s);
  }

  if (newSessions.length > 0) {
    const merged = [...existing, ...newSessions];
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(merged));
  }

  // Use imported profile if newer
  if (data.profile && data.profile.updatedAt) {
    const current = getDiagnosticProfile();
    if (!current || !current.updatedAt || data.profile.updatedAt > current.updatedAt) {
      saveDiagnosticProfile(data.profile);
    }
  }

  // Import elo system state if present and local is empty
  if (data.eloSystem) {
    const existing = localStorage.getItem('recurse-elo-system');
    if (!existing) {
      localStorage.setItem('recurse-elo-system', JSON.stringify(data.eloSystem));
    }
  }

  if (Array.isArray(data.telemetryEvents)) {
    mergeTelemetryEvents(data.telemetryEvents);
  }

  const newProblems = newSessions.reduce((sum, s) => sum + s.problems.length, 0);
  return { sessions: newSessions.length, problems: newProblems };
}
