import { useState, useRef, useEffect, useCallback } from 'react';
import type { ProblemAttempt, Session } from '../types';
import { getSessions, getDiagnosticProfile, isStorageNearFull, exportAllData, importData } from '../lib/storage';
import { getPercentile } from '../lib/elo';
import type { EloRatingSystem, RatingResult, TrajectoryPoint, Diagnostics, RecommendedRanges } from '../lib/elo';
import { generateRatingCard, copyRatingImage, downloadRatingImage, pickRoastLine } from '../lib/shareRating';
import { analyzeFromSessions } from '../lib/confusion-matrix';
import type { ConfusionMatrix, ThinkingTraceAnalysis, ThinkingTrace, ThinkingStep } from '../lib/confusion-matrix';

interface DashboardProps {
  onStartSession: () => void;
  onDrillWeaknesses?: () => void;
  onRetryFailures?: () => void;
  hasWeaknesses?: boolean;
  hasFailures?: boolean;
  eloSystem: EloRatingSystem;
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

export default function Dashboard({ onStartSession, onDrillWeaknesses, onRetryFailures, hasWeaknesses, hasFailures, eloSystem }: DashboardProps) {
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
  const eloRating = eloSystem.getRating();
  const eloTrajectory = eloSystem.getTrajectory();
  const eloDiagnostics = eloSystem.getDiagnostics();
  const eloRecommended = eloSystem.getRecommendedRange();

  // Confusion matrix + thinking traces (only after 5+ classified problems)
  const fullDiag = allAttempts.length >= 5 ? analyzeFromSessions(allSessions) : null;
  const confusion = fullDiag?.confusion ?? null;
  const thinking = fullDiag?.thinking ?? null;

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

        {/* Elo Rating Hero Card */}
        <EloHeroCard
          rating={eloRating}
          trajectory={eloTrajectory}
          diagnostics={eloDiagnostics}
          confusion={confusion}
          thinking={thinking}
          recommended={eloRecommended}
        />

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

        {/* Pattern Confusion (confusion matrix) */}
        {confusion && confusion.total >= 5 && (
          <PatternConfusionSection confusion={confusion} />
        )}

        {/* How You Think (thinking traces) */}
        {thinking && thinking.traces.length >= 5 && (
          <ThinkingTraceSection thinking={thinking} />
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

interface EloHeroCardProps {
  rating: RatingResult;
  trajectory: TrajectoryPoint[];
  diagnostics: Diagnostics | null;
  confusion: ConfusionMatrix | null;
  thinking: ThinkingTraceAnalysis | null;
  recommended: RecommendedRanges;
}

function EloHeroCard({ rating, trajectory, diagnostics, confusion, thinking, recommended }: EloHeroCardProps) {
  const [shareMsg, setShareMsg] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);

  const buildCanvas = async () => {
    const roastLine = pickRoastLine({ diagnostics, confusion, thinking, rating });
    return generateRatingCard({
      rating: rating.rating,
      percentile: getPercentile(rating.rating),
      ratedProblems: rating.totalAttempts,
      solveRate: rating.solveRate,
      patternAccuracy: rating.patternAccuracy,
      roastLine,
    });
  };

  const handleCopy = async () => {
    setGenerating(true);
    try {
      const canvas = await buildCanvas();
      const copied = await copyRatingImage(canvas);
      setShareMsg(copied ? 'Copied!' : 'Copy failed — try download');
      setTimeout(() => setShareMsg(null), 2000);
    } catch {
      setShareMsg('Failed');
      setTimeout(() => setShareMsg(null), 2000);
    } finally {
      setGenerating(false);
    }
  };

  const handleDownload = async () => {
    setGenerating(true);
    try {
      const canvas = await buildCanvas();
      downloadRatingImage(canvas);
      setShareMsg('Downloaded');
      setTimeout(() => setShareMsg(null), 2000);
    } catch {
      setShareMsg('Failed');
      setTimeout(() => setShareMsg(null), 2000);
    } finally {
      setGenerating(false);
    }
  };

  if (rating.totalAttempts === 0) {
    return (
      <div className="rounded-lg bg-surface border border-white/[0.06] p-6">
        <div className="flex items-center gap-4">
          <div className="text-[64px] font-bold tracking-tight text-text-muted elo-pulse leading-none">???</div>
          <div>
            <div className="text-[11px] font-medium text-text-muted uppercase tracking-wider mb-1">Estimated Rating</div>
            <p className="text-sm text-text-secondary">Complete 3 rated problems to get your Elo estimate.</p>
          </div>
        </div>
      </div>
    );
  }

  const isLow = rating.confidence === 'low';
  const progressPct = Math.max(0, Math.min(100, ((rating.rating - 800) / (2400 - 800)) * 100));
  const percentile = getPercentile(rating.rating);

  // Trend from trajectory
  const trendDelta = trajectory.length >= 2
    ? rating.rating - trajectory[0].rating + trajectory[0].delta
    : null;

  // Last 8 trajectory points for mini chart
  const recentTrajectory = trajectory.slice(-8);

  return (
    <div className={`rounded-lg bg-surface border border-white/[0.06] p-6 space-y-4 ${isLow ? 'opacity-80' : ''}`}>
      {/* Rating + Share */}
      <div className="flex items-start justify-between">
        <div>
          <div className="text-[64px] font-bold tracking-tight text-accent leading-none tabular-nums">
            {rating.rating.toLocaleString()}
          </div>
          <div className="text-[11px] font-medium text-text-muted uppercase tracking-wider mt-1">
            Estimated Rating
            {isLow && <span className="text-warning ml-2">Preliminary</span>}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {shareMsg && <span className="text-[11px] text-success">{shareMsg}</span>}
          <button
            onClick={handleCopy}
            disabled={generating}
            className="rounded-md border border-white/10 text-text-secondary font-medium text-xs px-3 py-1.5 cursor-pointer transition-all duration-150 hover:bg-white/5 hover:text-text-primary disabled:opacity-40"
          >
            {generating ? 'Generating...' : 'Copy Image'}
          </button>
          <button
            onClick={handleDownload}
            disabled={generating}
            className="rounded-md border border-white/10 text-text-secondary font-medium text-xs px-3 py-1.5 cursor-pointer transition-all duration-150 hover:bg-white/5 hover:text-text-primary disabled:opacity-40"
          >
            Download PNG
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="space-y-1.5">
        <div className="h-1.5 bg-white/[0.04] rounded-full overflow-hidden">
          <div
            className="h-full bg-accent rounded-full transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <div className="flex justify-between text-[10px] text-text-muted tabular-nums">
          <span>800</span>
          <span className="text-accent font-medium">{percentile}</span>
          <span>2400</span>
        </div>
      </div>

      {/* Stats row */}
      <div className="flex items-center gap-6 text-xs">
        <span className="text-text-muted">
          Confidence: <span className={rating.confidence === 'high' ? 'text-success' : rating.confidence === 'medium' ? 'text-accent' : 'text-warning'}>
            {rating.confidence.charAt(0).toUpperCase() + rating.confidence.slice(1)}
          </span>
          <span className="text-text-muted/60 ml-1">({rating.totalAttempts} rated)</span>
        </span>
        <span className="text-text-muted">
          Solve: <span className="text-text-primary">{rating.solveRate}%</span>
        </span>
        <span className="text-text-muted">
          Clean: <span className="text-text-primary">{rating.cleanRate}%</span>
        </span>
        <span className="text-text-muted">
          Pattern Acc: <span className="text-text-primary">{rating.patternAccuracy}%</span>
        </span>
        {trendDelta !== null && (
          <span className={trendDelta > 0 ? 'text-success' : trendDelta < 0 ? 'text-failure' : 'text-text-muted'}>
            {trendDelta > 0 ? '\u25B2' : trendDelta < 0 ? '\u25BC' : '\u2192'} {trendDelta > 0 ? '+' : ''}{Math.round(trendDelta)} overall
          </span>
        )}
      </div>

      {/* Rating trajectory (last 8) */}
      {recentTrajectory.length >= 2 && (
        <div className="pt-2 border-t border-white/[0.04]">
          <div className="text-[10px] font-medium text-text-muted uppercase tracking-wider mb-2">Rating Trajectory</div>
          <div className="flex items-end gap-1 h-10">
            {recentTrajectory.map((pt, i) => {
              const min = Math.min(...recentTrajectory.map(p => p.rating));
              const max = Math.max(...recentTrajectory.map(p => p.rating));
              const range = max - min || 1;
              const height = 8 + ((pt.rating - min) / range) * 32;
              return (
                <div key={i} className="flex flex-col items-center gap-0.5 flex-1" title={`#${pt.attempt}: ${pt.title} (${pt.delta > 0 ? '+' : ''}${pt.delta})`}>
                  <div
                    className={`w-full rounded-sm transition-all duration-300 ${pt.delta >= 0 ? 'bg-success/60' : 'bg-failure/60'}`}
                    style={{ height: `${height}px` }}
                  />
                  <span className="text-[9px] text-text-muted tabular-nums">{pt.rating}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Elo Leak Diagnostics */}
      {diagnostics?.primaryLeak && (
        <div className="pt-2 border-t border-white/[0.04]">
          <div className="text-[10px] font-medium text-text-muted uppercase tracking-wider mb-2">Elo Leaks</div>
          <div className="space-y-1.5">
            {diagnostics.allLeaks.slice(0, 3).map(leak => (
              <div key={leak.mode} className="flex items-center gap-3 text-xs">
                <span className="text-text-secondary w-32 truncate">{leak.mode}</span>
                <div className="flex-1 h-1 bg-white/[0.04] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-failure/60 rounded-full"
                    style={{ width: `${Math.min(100, (leak.totalEloLost / (diagnostics.allLeaks[0]?.totalEloLost || 1)) * 100)}%` }}
                  />
                </div>
                <span className="text-failure tabular-nums w-16 text-right">-{leak.totalEloLost}</span>
                <span className="text-text-muted tabular-nums w-12 text-right">({leak.count}x)</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommended Practice Range */}
      <div className="pt-2 border-t border-white/[0.04]">
        <div className="text-[10px] font-medium text-text-muted uppercase tracking-wider mb-2">Recommended Practice</div>
        <div className="flex gap-4 text-xs">
          <span className="text-text-muted">
            Warmup: <span className="text-success tabular-nums">{recommended.warmup.min}–{recommended.warmup.max}</span>
          </span>
          <span className="text-text-muted">
            Comfortable: <span className="text-accent tabular-nums">{recommended.comfortable.min}–{recommended.comfortable.max}</span>
          </span>
          <span className="text-text-muted">
            Stretch: <span className="text-warning tabular-nums">{recommended.stretch.min}–{recommended.stretch.max}</span>
          </span>
        </div>
      </div>
    </div>
  );
}

function EmptyState({ onStartSession }: { onStartSession: () => void }) {
  return (
    <div className="h-full flex items-center justify-center animate-fade-in">
      <div className="text-center max-w-md">
        <div className="text-[64px] font-bold tracking-tight text-text-muted elo-pulse leading-none mb-4">???</div>
        <h2 className="text-3xl font-semibold tracking-tight text-text-primary mb-3">RECURSE</h2>
        <p className="text-sm text-text-secondary mb-8 leading-relaxed">
          Complete 3 problems to generate your diagnostic profile and Elo rating.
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

// ─── Pattern Confusion Section ──────────────────────────────────

function PatternConfusionSection({ confusion }: { confusion: ConfusionMatrix }) {
  return (
    <div className="pt-2">
      <div className="flex items-center gap-3 mb-5">
        <div className="text-[11px] font-medium text-text-secondary uppercase tracking-wider">Pattern Confusion</div>
        <span className="text-[10px] text-text-muted tabular-nums">
          Classification accuracy: {Math.round(confusion.accuracy * 100)}% ({confusion.correct}/{confusion.total})
        </span>
      </div>

      {/* Top confusions */}
      {confusion.topConfusions.length > 0 && (
        <div className="space-y-2 mb-5">
          {confusion.topConfusions.slice(0, 6).map((c, i) => {
            const tint = c.count >= 3 ? 'bg-failure/8' : c.count >= 2 ? 'bg-warning/8' : 'bg-white/[0.02]';
            return (
              <div key={i} className={`flex items-center gap-2 rounded-md px-3 py-2 ${tint}`}>
                <span className="text-[11px] font-medium text-failure bg-failure/10 rounded-full px-2 py-0.5 shrink-0">
                  {c.guessed}
                </span>
                <span className="text-text-muted text-xs">&rarr; was actually</span>
                <span className="text-[11px] font-medium text-success bg-success/10 rounded-full px-2 py-0.5 shrink-0">
                  {c.actual}
                </span>
                <span className="text-[11px] text-text-muted tabular-nums">({c.count}x)</span>
                <span className="text-[10px] text-text-muted truncate ml-auto">{c.problems.join(', ')}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* Blind spots */}
      {confusion.blindSpots.length > 0 && (
        <div className="mb-4">
          <div className="text-[10px] font-medium text-failure uppercase tracking-wider mb-2">Blind Spots</div>
          <div className="space-y-1">
            {confusion.blindSpots.slice(0, 3).map((bs, i) => (
              <div key={i} className="text-xs text-text-secondary">
                You miss <span className="font-medium text-failure">{bs.actual}</span>{' '}
                {Math.round(bs.missRate * 100)}% of the time
                <span className="text-text-muted"> (seen {bs.totalSeen}, missed {Math.round(bs.missRate * bs.totalSeen)})</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Strong patterns */}
      {confusion.strongPatterns.length > 0 && (
        <div>
          <div className="text-[10px] font-medium text-success uppercase tracking-wider mb-2">Strong</div>
          <div className="flex gap-2 flex-wrap">
            {confusion.strongPatterns.map(p => (
              <span key={p} className="text-[11px] font-medium text-success bg-success/10 rounded-full px-2.5 py-0.5">
                {p}
              </span>
            ))}
            <span className="text-[10px] text-text-muted self-center">(never misidentified)</span>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Thinking Trace Section ─────────────────────────────────────

function ThinkingTraceSection({ thinking }: { thinking: ThinkingTraceAnalysis }) {
  const [expandedTrace, setExpandedTrace] = useState<string | null>(null);
  const { aggregate, behavioralProfile, traces } = thinking;

  return (
    <div className="pt-2">
      <div className="text-[11px] font-medium text-text-secondary mb-5 uppercase tracking-wider">How You Think</div>

      {/* Aggregate stats */}
      <div className="flex gap-6 mb-5 text-xs">
        <span className="text-text-muted">
          Planning: <span className={`font-medium ${aggregate.planningRate >= 60 ? 'text-success' : aggregate.planningRate >= 30 ? 'text-warning' : 'text-failure'}`}>
            {aggregate.planningRate}%
          </span>
        </span>
        <span className="text-text-muted">
          Pseudocode: <span className={`font-medium ${aggregate.pseudocodeRate >= 30 ? 'text-success' : 'text-warning'}`}>
            {aggregate.pseudocodeRate}%
          </span>
        </span>
        <span className="text-text-muted">
          Rush rate: <span className={`font-medium ${aggregate.rushRate <= 20 ? 'text-success' : aggregate.rushRate <= 40 ? 'text-warning' : 'text-failure'}`}>
            {aggregate.rushRate}%
          </span>
        </span>
        <span className="text-text-muted">
          Pattern acc: <span className="font-medium text-text-primary">{aggregate.patternAccuracy}%</span>
          {aggregate.closeAccuracy > aggregate.patternAccuracy && (
            <span className="text-text-muted/60"> ({aggregate.closeAccuracy}% close)</span>
          )}
        </span>
      </div>

      {/* Behavioral profile */}
      {behavioralProfile.length > 0 && (
        <div className="space-y-2 mb-5">
          {behavioralProfile.map((insight, i) => (
            <div key={i} className="flex items-start gap-2 text-sm text-text-secondary">
              <span className="text-accent mt-0.5 shrink-0">&#x2022;</span>
              <span className="leading-relaxed">{insight}</span>
            </div>
          ))}
        </div>
      )}

      {/* Per-problem trace list (clickable) */}
      {traces.length > 0 && (
        <div className="space-y-1">
          <div className="text-[10px] font-medium text-text-muted uppercase tracking-wider mb-2">Problem Traces</div>
          {traces.slice(-10).reverse().map(trace => (
            <div key={trace.problemId}>
              <button
                onClick={() => setExpandedTrace(expandedTrace === trace.problemId ? null : trace.problemId)}
                className="w-full flex items-center gap-3 py-1.5 text-xs text-text-secondary hover:text-text-primary cursor-pointer transition-colors"
              >
                <span className="text-[10px] text-text-muted">{expandedTrace === trace.problemId ? '\u25BC' : '\u25B6'}</span>
                <span className="truncate flex-1 text-left">{trace.title}</span>
                <span className={`text-[10px] font-medium rounded-full px-2 py-0.5 ${
                  trace.result === 'solved' ? 'text-success bg-success/10' : 'text-failure bg-failure/10'
                }`}>
                  {trace.result}
                </span>
                <span className="text-[10px] text-text-muted truncate max-w-[200px]">{trace.summary}</span>
              </button>
              {expandedTrace === trace.problemId && (
                <ThinkingTimeline trace={trace} />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Thinking Timeline (shared between Dashboard and DiagnosisPhase) ──

function ThinkingTimeline({ trace }: { trace: ThinkingTrace }) {
  const qualityDot = (q?: ThinkingStep['quality']) => {
    if (q === 'strong') return 'bg-success';
    if (q === 'weak') return 'bg-failure';
    return 'bg-warning';
  };

  return (
    <div className="ml-6 pl-4 border-l border-white/[0.06] py-2 space-y-2">
      <div className="text-[10px] text-text-muted mb-1">{trace.summary}</div>
      {trace.steps.map((step, i) => (
        <div key={i} className="flex items-start gap-2">
          <div className={`w-2 h-2 rounded-full mt-1 shrink-0 ${qualityDot(step.quality)}`} />
          <div className="min-w-0">
            <span className="text-[10px] font-semibold text-text-muted uppercase tracking-wider">{step.phase}</span>
            <span className="text-xs text-text-secondary ml-2">{step.description}</span>
          </div>
        </div>
      ))}
      {trace.failurePoint && (
        <div className="flex items-start gap-2 mt-1 px-2 py-1 rounded bg-failure/5">
          <span className="text-[10px] text-failure font-medium">Critical failure:</span>
          <span className="text-[10px] text-text-secondary">{trace.failurePoint.description}</span>
        </div>
      )}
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
