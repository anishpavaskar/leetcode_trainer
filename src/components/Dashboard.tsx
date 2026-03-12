import { useState, useRef, useEffect, useCallback } from 'react';
import type { ProblemAttempt, Session } from '../types';
import { getSessions, getDiagnosticProfile, isStorageNearFull, exportAllData, importData } from '../lib/storage';

interface DashboardProps {
  onStartSession: () => void;
  onDrillWeaknesses?: () => void;
  onRetryFailures?: () => void;
  hasWeaknesses?: boolean;
  hasFailures?: boolean;
}

function handleExport() {
  const data = exportAllData();
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `recurse-export-${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function Dashboard({ onStartSession, onDrillWeaknesses, onRetryFailures, hasWeaknesses, hasFailures }: DashboardProps) {
  const [refreshKey, setRefreshKey] = useState(0);
  const [importMsg, setImportMsg] = useState<{ text: string; isError: boolean } | null>(null);
  const importTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Cleanup timer on unmount
  useEffect(() => () => { if (importTimer.current) clearTimeout(importTimer.current); }, []);

  const handleImport = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    // Reset input so re-selecting same file works
    e.target.value = '';

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const result = importData(reader.result as string);
        if (result.sessions === 0) {
          setImportMsg({ text: 'No new sessions to import (all duplicates)', isError: false });
        } else {
          setImportMsg({ text: `Imported ${result.sessions} sessions (${result.problems} problems)`, isError: false });
          setRefreshKey(k => k + 1);
        }
      } catch {
        setImportMsg({ text: 'Invalid Recurse export file', isError: true });
      }
      if (importTimer.current) clearTimeout(importTimer.current);
      importTimer.current = setTimeout(() => setImportMsg(null), 3000);
    };
    reader.readAsText(file);
  }, []);

  // Re-read from storage on refreshKey change
  void refreshKey;
  const allSessions = getSessions();
  const allAttempts = allSessions.flatMap(s => s.problems);
  const profile = getDiagnosticProfile();

  if (allAttempts.length === 0) {
    return <EmptyState onStartSession={onStartSession} />;
  }

  const stats = computeStats(allAttempts);
  const classifyAccByPattern = computeClassifyAccuracy(allAttempts);
  const trend = computeTrend(allSessions);

  return (
    <div className="h-full overflow-y-auto p-6 animate-fade-in">
      <div className="max-w-[1100px] mx-auto px-6 space-y-10">
        {/* Header + Start buttons */}
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold tracking-tight text-text-primary">Overview</h2>
          <div className="flex gap-2">
            {hasFailures && onRetryFailures && (
              <button
                onClick={onRetryFailures}
                className="rounded-md border border-failure/30 text-failure font-medium text-sm px-4 py-2 cursor-pointer transition-all duration-150 hover:bg-failure/5"
              >
                Retry Failures
              </button>
            )}
            {hasWeaknesses && onDrillWeaknesses && (
              <button
                onClick={onDrillWeaknesses}
                className="rounded-md border border-warning/30 text-warning font-medium text-sm px-4 py-2 cursor-pointer transition-all duration-150 hover:bg-warning/5"
              >
                Drill Weaknesses
              </button>
            )}
            <button
              onClick={onStartSession}
              className="rounded-md bg-accent text-white font-medium text-sm px-5 py-2 cursor-pointer transition-all duration-150 hover:brightness-110"
            >
              Start Session
            </button>
          </div>
        </div>

        {/* Diagnostic profile from Claude */}
        {profile && (
          <div className="rounded-lg bg-surface border-l-[3px] border-accent p-6 space-y-3">
            <div className="flex items-center gap-2">
              <div className="text-[11px] font-medium text-text-muted uppercase tracking-wider">Diagnostic Profile</div>
              {profile.confidence === 'low' && (
                <span className="text-[10px] font-medium text-warning bg-warning/10 rounded-full px-2 py-0.5">
                  Preliminary — {profile.problemCount} problems
                </span>
              )}
              {profile.confidence === 'medium' && (
                <span className="text-[10px] font-medium text-accent bg-accent/10 rounded-full px-2 py-0.5">
                  {profile.problemCount} problems
                </span>
              )}
            </div>
            <p className="text-sm font-semibold text-text-primary leading-relaxed">{profile.primaryBottleneck}</p>
            <p className="text-sm text-text-secondary leading-relaxed">{profile.evidence}</p>
            {profile.patternWeaknesses.length > 0 && (
              <div className="flex gap-2 flex-wrap">
                {profile.patternWeaknesses.map(p => (
                  <span key={p} className="text-[11px] font-medium text-failure bg-failure/10 rounded-full px-2.5 py-0.5">{p}</span>
                ))}
              </div>
            )}
            <div className="text-xs text-text-secondary">
              Trajectory: <span className={
                profile.trajectory === 'improving' ? 'text-success' :
                profile.trajectory === 'declining' ? 'text-failure' :
                'text-warning'
              }>{profile.trajectory}</span> — {profile.trajectoryDetail}
            </div>
          </div>
        )}

        {/* Stats row — large floating numbers */}
        <div className="grid grid-cols-5 gap-8">
          <StatCard label="Problems" value={String(stats.total)} />
          <StatCard
            label="Solve Rate"
            value={`${stats.total > 0 ? Math.round((stats.solved / stats.total) * 100) : 0}%`}
            color={stats.solved / stats.total >= 0.5 ? 'text-success' : 'text-failure'}
          />
          <StatCard
            label="Classify Acc."
            value={`${stats.classifyAccuracy}%`}
            color={stats.classifyAccuracy >= 50 ? 'text-success' : 'text-failure'}
          />
          <StatCard label="Avg Time" value={`${stats.avgTime}m`} />
          <StatCard
            label="Self-Sufficient"
            value={`${stats.selfSufficiencyRate}%`}
            color={stats.selfSufficiencyRate >= 70 ? 'text-success' : stats.selfSufficiencyRate >= 40 ? 'text-warning' : 'text-failure'}
          />
        </div>

        {/* Pattern accuracy bars */}
        {Object.keys(classifyAccByPattern).length > 0 && (
          <div className="pt-2">
            <div className="text-[11px] font-medium text-text-secondary mb-5 uppercase tracking-wider">Pattern Classification</div>
            <div className="space-y-2.5">
              {Object.entries(classifyAccByPattern)
                .sort((a, b) => a[1].accuracy - b[1].accuracy)
                .map(([pattern, { accuracy, correct, total }]) => (
                  <div key={pattern} className="flex items-center gap-3">
                    <span className="text-xs text-text-secondary w-36 shrink-0 truncate">{pattern}</span>
                    <div className="flex-1 h-1 bg-white/[0.04] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${accuracy >= 60 ? 'bg-success' : accuracy >= 40 ? 'bg-warning' : 'bg-failure'}`}
                        style={{ width: `${accuracy}%` }}
                      />
                    </div>
                    <span className="text-xs text-text-muted w-24 text-right tabular-nums">
                      {accuracy}% <span className="text-text-muted/60">({correct}/{total})</span>
                    </span>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Failure mode distribution */}
        {Object.keys(stats.failureModes).length > 0 && (
          <div className="pt-2">
            <div className="text-[11px] font-medium text-text-secondary mb-5 uppercase tracking-wider">Failure Modes</div>
            <div className="space-y-2.5">
              {Object.entries(stats.failureModes)
                .sort((a, b) => b[1] - a[1])
                .map(([mode, count]) => {
                  const maxCount = Math.max(...Object.values(stats.failureModes));
                  const pct = Math.round((count / maxCount) * 100);
                  return (
                    <div key={mode} className="flex items-center gap-3">
                      <span className="text-xs text-text-secondary w-36 shrink-0">{mode}</span>
                      <div className="flex-1 h-1 bg-white/[0.04] rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${mode === 'CLEAN' ? 'bg-success' : 'bg-warning'}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-xs text-text-muted w-24 text-right tabular-nums">{count}</span>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* Session history */}
        {allSessions.length > 0 && (
          <div className="pt-2">
            <div className="text-[11px] font-medium text-text-secondary mb-5 uppercase tracking-wider">Session History</div>
            <div>
              {[...allSessions].reverse().map((s, i) => {
                const solved = s.problems.filter(p => p.result === 'solved').length;
                const correct = s.problems.filter(p => p.userPattern === p.actualPattern).length;
                const solveRate = s.problems.length > 0 ? Math.round((solved / s.problems.length) * 100) : 0;
                const classifyRate = s.problems.length > 0 ? Math.round((correct / s.problems.length) * 100) : 0;
                return (
                  <div key={s.sessionId} className={`flex items-center gap-6 py-2.5 border-b border-white/[0.03] text-sm ${i % 2 === 1 ? 'bg-surface/50' : ''}`}>
                    <span className="text-text-muted w-24 tabular-nums">{s.date}</span>
                    <span className="text-text-secondary">{s.problems.length} problems</span>
                    <span className={`tabular-nums ${solveRate >= 50 ? 'text-success' : 'text-failure'}`}>
                      {solveRate}% solved
                    </span>
                    <span className={`tabular-nums ${classifyRate >= 50 ? 'text-success' : 'text-failure'}`}>
                      {classifyRate}% classified
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Trend */}
        {trend && (
          <div className="text-sm text-text-secondary">
            {trend}
          </div>
        )}

        {/* What to work on next */}
        {profile?.nextAction && (
          <div className="border-l-[3px] border-accent pl-5 py-2">
            <div className="text-[11px] font-medium text-accent mb-2 uppercase tracking-wider">What to Work On Next</div>
            <p className="text-sm text-text-primary leading-relaxed">{profile.nextAction}</p>
            {profile.improvementAreas && (
              <p className="text-xs text-text-secondary mt-2 leading-relaxed">{profile.improvementAreas}</p>
            )}
          </div>
        )}

        {/* Storage warning */}
        {isStorageNearFull() && (
          <div className="rounded-lg border border-warning/30 bg-warning/5 p-4 flex items-center justify-between">
            <span className="text-sm text-warning">Storage nearly full. Export your data to avoid losing progress.</span>
            <button
              onClick={handleExport}
              className="rounded-md bg-warning text-white font-medium text-sm px-4 py-1.5 cursor-pointer transition-all duration-150 hover:brightness-110"
            >
              Export
            </button>
          </div>
        )}

        {/* Import confirmation / error */}
        {importMsg && (
          <div className={`text-sm ${importMsg.isError ? 'text-failure' : 'text-success'}`}>
            {importMsg.text}
          </div>
        )}

        {/* Data import / export */}
        <div className="flex justify-end gap-4 pb-4">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleImport}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="rounded-md border border-white/10 text-text-secondary font-medium text-xs px-4 py-1.5 cursor-pointer transition-all duration-150 hover:bg-white/5 hover:text-text-primary"
          >
            Import Data
          </button>
          <button
            onClick={handleExport}
            className="text-xs text-text-muted hover:text-text-secondary cursor-pointer transition-colors duration-150"
          >
            Export Data (JSON)
          </button>
        </div>
      </div>
    </div>
  );
}

function EmptyState({ onStartSession }: { onStartSession: () => void }) {
  return (
    <div className="h-full flex items-center justify-center animate-fade-in">
      <div className="text-center max-w-md">
        <h2 className="text-3xl font-semibold tracking-tight text-text-primary mb-3">RECURSE</h2>
        <p className="text-sm text-text-secondary mb-8 leading-relaxed">
          Complete 3 problems to generate your first diagnostic profile.
        </p>
        <button
          onClick={onStartSession}
          className="rounded-md bg-accent text-white font-medium text-sm px-8 py-3 cursor-pointer transition-all duration-150 hover:brightness-110"
        >
          Start Session
        </button>
      </div>
    </div>
  );
}

interface Stats {
  total: number;
  solved: number;
  classifyAccuracy: number;
  avgTime: number;
  failureModes: Record<string, number>;
  selfSufficiencyRate: number;
}

function computeStats(attempts: ProblemAttempt[]): Stats {
  const total = attempts.length;
  const solved = attempts.filter(a => a.result === 'solved').length;
  const correctClassify = attempts.filter(a => a.userPattern === a.actualPattern).length;
  const avgTime = total > 0 ? Math.round(attempts.reduce((s, a) => s + a.timeSpent, 0) / total / 60) : 0;

  const failureModes: Record<string, number> = {};
  for (const a of attempts) {
    failureModes[a.failureMode] = (failureModes[a.failureMode] || 0) + 1;
  }

  const withoutTutor = attempts.filter(a => !a.tutorMessages || a.tutorMessages === 0).length;
  const selfSufficiencyRate = total > 0 ? Math.round((withoutTutor / total) * 100) : 100;

  return {
    total,
    solved,
    classifyAccuracy: total > 0 ? Math.round((correctClassify / total) * 100) : 0,
    avgTime,
    failureModes,
    selfSufficiencyRate,
  };
}

function computeClassifyAccuracy(attempts: ProblemAttempt[]): Record<string, { accuracy: number; correct: number; total: number }> {
  const byPattern: Record<string, { correct: number; total: number }> = {};
  for (const a of attempts) {
    if (!byPattern[a.actualPattern]) byPattern[a.actualPattern] = { correct: 0, total: 0 };
    byPattern[a.actualPattern].total++;
    if (a.userPattern === a.actualPattern) byPattern[a.actualPattern].correct++;
  }
  const result: Record<string, { accuracy: number; correct: number; total: number }> = {};
  for (const [pattern, { correct, total }] of Object.entries(byPattern)) {
    result[pattern] = { accuracy: Math.round((correct / total) * 100), correct, total };
  }
  return result;
}

function computeTrend(sessions: Session[]): string | null {
  if (sessions.length < 2) return null;
  const accuracies = sessions.map(s => {
    if (s.problems.length === 0) return 0;
    const correct = s.problems.filter(p => p.userPattern === p.actualPattern).length;
    return Math.round((correct / s.problems.length) * 100);
  });
  const first = accuracies[0];
  const last = accuracies[accuracies.length - 1];
  const arrow = last > first ? '\u2191' : last < first ? '\u2193' : '\u2192';
  return `Classification accuracy: ${first}% ${arrow} ${last}% over ${sessions.length} sessions`;
}

function StatCard({ label, value, color = 'text-text-primary' }: { label: string; value: string; color?: string }) {
  return (
    <div>
      <div className={`text-[32px] font-semibold tracking-tight tabular-nums ${color}`}>{value}</div>
      <div className="text-[11px] text-text-muted uppercase tracking-wider mt-1">{label}</div>
    </div>
  );
}
