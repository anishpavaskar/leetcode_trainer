import type { Session, ProblemAttempt } from '../types';

const SESSIONS_KEY = 'leetcode-trainer-sessions';
const SETTINGS_KEY = 'leetcode-trainer-settings';

export function getSessions(): Session[] {
  const raw = localStorage.getItem(SESSIONS_KEY);
  return raw ? JSON.parse(raw) : [];
}

export function saveSession(session: Session): void {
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
  return getSessions().flatMap(s => s.problems);
}

export function getApiKey(): string {
  const envKey = import.meta.env.VITE_ANTHROPIC_API_KEY;
  if (envKey && envKey !== 'your-api-key-here') return envKey;
  const settings = localStorage.getItem(SETTINGS_KEY);
  if (settings) {
    const parsed = JSON.parse(settings);
    return parsed.apiKey || '';
  }
  return '';
}

export function saveApiKey(key: string): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify({ apiKey: key }));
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
  return JSON.stringify({
    sessions: getSessions(),
    profile: getDiagnosticProfile(),
    exportedAt: new Date().toISOString(),
  }, null, 2);
}
