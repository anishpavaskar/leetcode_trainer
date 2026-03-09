import type { ProblemAttempt, Session } from '../types';
import { getSessions } from '../lib/storage';

interface DashboardProps {
  currentSession: Session;
  onNewSession: () => void;
}

export default function Dashboard({ currentSession, onNewSession }: DashboardProps) {
  const allSessions = getSessions();
  const allAttempts = allSessions.flatMap(s => s.problems);
  const sessionAttempts = currentSession.problems;

  const stats = computeStats(sessionAttempts);
  const allTimeStats = computeStats(allAttempts);

  return (
    <div className="h-full overflow-y-auto p-6">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-mono font-bold text-text-primary">SESSION SUMMARY</h2>
          <button
            onClick={onNewSession}
            className="px-4 py-2 bg-accent text-black font-mono font-bold text-sm cursor-pointer hover:bg-amber-400"
          >
            NEW SESSION →
          </button>
        </div>

        {/* This session */}
        <StatsBlock title="THIS SESSION" stats={stats} />

        {/* All time */}
        {allAttempts.length > sessionAttempts.length && (
          <StatsBlock title="ALL TIME" stats={allTimeStats} />
        )}

        {/* Weakness callouts */}
        {allAttempts.length > 0 && (
          <div>
            <h3 className="text-xs font-mono text-text-secondary mb-3 uppercase tracking-wider">
              Weaknesses
            </h3>
            <div className="space-y-2">
              {getWeaknesses(allAttempts).map((w, i) => (
                <div key={i} className="text-sm font-mono text-failure">
                  • {w}
                </div>
              ))}
            </div>
          </div>
        )}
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
  patternPerformance: Record<string, { solved: number; total: number }>;
}

function computeStats(attempts: ProblemAttempt[]): Stats {
  const total = attempts.length;
  const solved = attempts.filter(a => a.result === 'solved').length;
  const correctClassify = attempts.filter(a => a.userPattern === a.actualPattern).length;
  const avgTime = total > 0 ? Math.round(attempts.reduce((s, a) => s + a.timeSpent, 0) / total / 60) : 0;

  const failureModes: Record<string, number> = {};
  const patternPerformance: Record<string, { solved: number; total: number }> = {};

  for (const a of attempts) {
    failureModes[a.failureMode] = (failureModes[a.failureMode] || 0) + 1;

    if (!patternPerformance[a.actualPattern]) {
      patternPerformance[a.actualPattern] = { solved: 0, total: 0 };
    }
    patternPerformance[a.actualPattern].total++;
    if (a.result === 'solved') patternPerformance[a.actualPattern].solved++;
  }

  return {
    total,
    solved,
    classifyAccuracy: total > 0 ? Math.round((correctClassify / total) * 100) : 0,
    avgTime,
    failureModes,
    patternPerformance,
  };
}

function StatsBlock({ title, stats }: { title: string; stats: Stats }) {
  return (
    <div>
      <h3 className="text-xs font-mono text-text-secondary mb-3 uppercase tracking-wider">{title}</h3>
      <div className="grid grid-cols-4 gap-4 mb-4">
        <StatCard label="Problems" value={String(stats.total)} />
        <StatCard label="Solve Rate" value={`${stats.total > 0 ? Math.round((stats.solved / stats.total) * 100) : 0}%`} color={stats.solved / stats.total >= 0.5 ? 'text-success' : 'text-failure'} />
        <StatCard label="Pattern Acc." value={`${stats.classifyAccuracy}%`} color={stats.classifyAccuracy >= 50 ? 'text-success' : 'text-failure'} />
        <StatCard label="Avg Time" value={`${stats.avgTime}m`} />
      </div>

      {/* Failure modes */}
      {Object.keys(stats.failureModes).length > 0 && (
        <div className="mb-4">
          <div className="text-xs font-mono text-text-secondary mb-2">FAILURE MODES</div>
          <div className="flex flex-wrap gap-2">
            {Object.entries(stats.failureModes)
              .sort((a, b) => b[1] - a[1])
              .map(([mode, count]) => (
                <span
                  key={mode}
                  className={`px-2 py-1 text-xs font-mono border ${
                    mode === 'CLEAN' ? 'text-success border-success' : 'text-warning border-warning'
                  }`}
                >
                  {mode}: {count}
                </span>
              ))}
          </div>
        </div>
      )}

      {/* Pattern performance */}
      {Object.keys(stats.patternPerformance).length > 0 && (
        <div>
          <div className="text-xs font-mono text-text-secondary mb-2">PATTERN BREAKDOWN</div>
          <div className="grid grid-cols-2 gap-1">
            {Object.entries(stats.patternPerformance)
              .sort((a, b) => (a[1].solved / a[1].total) - (b[1].solved / b[1].total))
              .map(([pattern, { solved, total }]) => {
                const rate = Math.round((solved / total) * 100);
                return (
                  <div key={pattern} className="flex items-center gap-2 text-xs font-mono py-1">
                    <span className="text-text-secondary w-36 truncate">{pattern}</span>
                    <span className={rate >= 50 ? 'text-success' : 'text-failure'}>
                      {solved}/{total} ({rate}%)
                    </span>
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, color = 'text-text-primary' }: { label: string; value: string; color?: string }) {
  return (
    <div className="border border-border bg-surface p-3">
      <div className="text-xs font-mono text-text-secondary mb-1">{label}</div>
      <div className={`text-xl font-mono font-bold ${color}`}>{value}</div>
    </div>
  );
}

function getWeaknesses(attempts: ProblemAttempt[]): string[] {
  const weaknesses: string[] = [];
  const patternPerf: Record<string, { solved: number; total: number }> = {};
  const failureCounts: Record<string, number> = {};

  for (const a of attempts) {
    if (!patternPerf[a.actualPattern]) patternPerf[a.actualPattern] = { solved: 0, total: 0 };
    patternPerf[a.actualPattern].total++;
    if (a.result === 'solved') patternPerf[a.actualPattern].solved++;
    if (a.failureMode !== 'CLEAN') {
      failureCounts[a.failureMode] = (failureCounts[a.failureMode] || 0) + 1;
    }
  }

  // Weak patterns
  for (const [pattern, { solved, total }] of Object.entries(patternPerf)) {
    if (total >= 2 && solved / total < 0.4) {
      weaknesses.push(`${pattern}: ${Math.round((solved/total)*100)}% solve rate (${solved}/${total})`);
    }
  }

  // Dominant failure mode
  const sorted = Object.entries(failureCounts).sort((a, b) => b[1] - a[1]);
  if (sorted.length > 0 && sorted[0][1] >= 2) {
    weaknesses.push(`Most common failure: ${sorted[0][0]} (${sorted[0][1]} times)`);
  }

  // Classification accuracy
  const correctClassify = attempts.filter(a => a.userPattern === a.actualPattern).length;
  const classifyRate = Math.round((correctClassify / attempts.length) * 100);
  if (classifyRate < 50) {
    weaknesses.push(`Pattern recognition accuracy: ${classifyRate}% — practice identifying patterns before coding`);
  }

  if (weaknesses.length === 0) {
    weaknesses.push('Not enough data yet. Keep grinding.');
  }

  return weaknesses;
}
