import type { ProblemAttempt, Session } from '../types';
import { getSessions, getDiagnosticProfile, isStorageNearFull, exportAllData } from '../lib/storage';

interface DashboardProps {
  onStartSession: () => void;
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

export default function Dashboard({ onStartSession }: DashboardProps) {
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
    <div className="h-full overflow-y-auto p-6">
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Header + Start button */}
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-mono font-bold text-text-primary">XRAY</h2>
          <button
            onClick={onStartSession}
            className="px-5 py-2 bg-accent text-black font-mono font-bold text-sm cursor-pointer hover:bg-amber-400"
          >
            START SESSION
          </button>
        </div>

        {/* Diagnostic profile from Claude */}
        {profile && (
          <div className="border border-border bg-surface p-4 space-y-3">
            <div className="flex items-center gap-2">
              <div className="text-xs font-mono text-text-secondary uppercase tracking-wider">Diagnostic Profile</div>
              {profile.confidence === 'low' && (
                <span className="text-[10px] font-mono text-warning border border-warning px-1.5 py-0.5">
                  PRELIMINARY — {profile.problemCount} problems
                </span>
              )}
              {profile.confidence === 'medium' && (
                <span className="text-[10px] font-mono text-accent border border-accent px-1.5 py-0.5">
                  {profile.problemCount} problems
                </span>
              )}
            </div>
            <p className="text-sm text-text-primary font-bold leading-relaxed">{profile.primaryBottleneck}</p>
            <p className="text-sm text-text-secondary leading-relaxed">{profile.evidence}</p>
            {profile.patternWeaknesses.length > 0 && (
              <div className="flex gap-2 flex-wrap">
                {profile.patternWeaknesses.map(p => (
                  <span key={p} className="text-xs font-mono text-failure border border-failure px-2 py-0.5">{p}</span>
                ))}
              </div>
            )}
            <div className="text-xs font-mono text-text-secondary">
              Trajectory: <span className={
                profile.trajectory === 'improving' ? 'text-success' :
                profile.trajectory === 'declining' ? 'text-failure' :
                'text-warning'
              }>{profile.trajectory}</span> — {profile.trajectoryDetail}
            </div>
          </div>
        )}

        {/* Stats row */}
        <div className="grid grid-cols-4 gap-4">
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
        </div>

        {/* Pattern accuracy bars */}
        {Object.keys(classifyAccByPattern).length > 0 && (
          <div>
            <div className="text-xs font-mono text-text-secondary mb-3 uppercase tracking-wider">Pattern Classification Accuracy</div>
            <div className="space-y-2">
              {Object.entries(classifyAccByPattern)
                .sort((a, b) => a[1].accuracy - b[1].accuracy)
                .map(([pattern, { accuracy, correct, total }]) => (
                  <div key={pattern} className="flex items-center gap-3">
                    <span className="text-xs font-mono text-text-secondary w-36 shrink-0 truncate">{pattern}</span>
                    <div className="flex-1 h-4 bg-bg border border-border relative">
                      <div
                        className={`h-full ${accuracy >= 60 ? 'bg-success' : accuracy >= 40 ? 'bg-warning' : 'bg-failure'}`}
                        style={{ width: `${accuracy}%` }}
                      />
                    </div>
                    <span className="text-xs font-mono text-text-secondary w-20 text-right">
                      {accuracy}% ({correct}/{total})
                    </span>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Failure mode distribution */}
        {Object.keys(stats.failureModes).length > 0 && (
          <div>
            <div className="text-xs font-mono text-text-secondary mb-3 uppercase tracking-wider">Failure Mode Distribution</div>
            <div className="space-y-1">
              {Object.entries(stats.failureModes)
                .sort((a, b) => b[1] - a[1])
                .map(([mode, count]) => {
                  const maxCount = Math.max(...Object.values(stats.failureModes));
                  const pct = Math.round((count / maxCount) * 100);
                  return (
                    <div key={mode} className="flex items-center gap-3">
                      <span className="text-xs font-mono text-text-secondary w-32 shrink-0">{mode}</span>
                      <div className="flex-1 h-4 bg-bg border border-border relative">
                        <div
                          className={`h-full ${mode === 'CLEAN' ? 'bg-success' : 'bg-warning'}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-xs font-mono text-text-secondary w-8 text-right">{count}</span>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* Session history */}
        {allSessions.length > 0 && (
          <div>
            <div className="text-xs font-mono text-text-secondary mb-3 uppercase tracking-wider">Session History</div>
            <div className="space-y-1">
              {[...allSessions].reverse().map(s => {
                const solved = s.problems.filter(p => p.result === 'solved').length;
                const correct = s.problems.filter(p => p.userPattern === p.actualPattern).length;
                const solveRate = s.problems.length > 0 ? Math.round((solved / s.problems.length) * 100) : 0;
                const classifyRate = s.problems.length > 0 ? Math.round((correct / s.problems.length) * 100) : 0;
                return (
                  <div key={s.sessionId} className="flex items-center gap-4 py-2 border-b border-border text-xs font-mono">
                    <span className="text-text-secondary w-24">{s.date}</span>
                    <span className="text-text-primary">{s.problems.length} problems</span>
                    <span className={solveRate >= 50 ? 'text-success' : 'text-failure'}>
                      {solveRate}% solved
                    </span>
                    <span className={classifyRate >= 50 ? 'text-success' : 'text-failure'}>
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
          <div className="text-sm font-mono text-text-secondary">
            {trend}
          </div>
        )}

        {/* What to work on next */}
        {profile?.nextAction && (
          <div className="border border-accent/30 bg-surface p-4">
            <div className="text-xs font-mono text-accent mb-2 uppercase tracking-wider">What to Work On Next</div>
            <p className="text-sm text-text-primary leading-relaxed">{profile.nextAction}</p>
            {profile.improvementAreas && (
              <p className="text-xs text-text-secondary mt-2 leading-relaxed">{profile.improvementAreas}</p>
            )}
          </div>
        )}

        {/* Storage warning */}
        {isStorageNearFull() && (
          <div className="border border-warning bg-surface p-3 flex items-center justify-between">
            <span className="text-xs font-mono text-warning">Storage nearly full. Export your data to avoid losing progress.</span>
            <button
              onClick={handleExport}
              className="px-3 py-1 text-xs font-mono font-bold text-black bg-warning cursor-pointer hover:bg-amber-300"
            >
              EXPORT
            </button>
          </div>
        )}

        {/* Data export */}
        <div className="flex justify-end">
          <button
            onClick={handleExport}
            className="text-xs font-mono text-text-secondary hover:text-text-primary cursor-pointer"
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
    <div className="h-full flex items-center justify-center">
      <div className="text-center max-w-md">
        <h2 className="text-xl font-mono font-bold text-text-primary mb-3">XRAY</h2>
        <p className="text-sm text-text-secondary mb-8 leading-relaxed">
          Complete 3 problems to generate your first diagnostic profile.
        </p>
        <button
          onClick={onStartSession}
          className="px-8 py-3 bg-accent text-black font-mono font-bold text-sm cursor-pointer hover:bg-amber-400"
        >
          START SESSION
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

  return {
    total,
    solved,
    classifyAccuracy: total > 0 ? Math.round((correctClassify / total) * 100) : 0,
    avgTime,
    failureModes,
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
    <div className="border border-border bg-surface p-3">
      <div className="text-xs font-mono text-text-secondary mb-1">{label}</div>
      <div className={`text-xl font-mono font-bold ${color}`}>{value}</div>
    </div>
  );
}
