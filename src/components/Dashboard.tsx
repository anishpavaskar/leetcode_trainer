import { useState, useRef, useEffect, useCallback } from 'react';
import type { ProblemAttempt } from '../types';
import { getSessions, getDiagnosticProfile, isStorageNearFull, exportAllData, importData } from '../lib/storage';
import { getPercentile } from '../lib/elo';
import type { EloRatingSystem, RatingResult, TrajectoryPoint, Diagnostics } from '../lib/elo';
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

const SECTION = 'text-[11px] font-medium text-text-muted uppercase tracking-[0.05em]';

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

  useEffect(() => () => { if (importTimer.current) clearTimeout(importTimer.current); }, []);

  const handleImport = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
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

  void refreshKey;
  const allSessions = getSessions();
  const allAttempts = allSessions.flatMap(s => s.problems);
  const profile = getDiagnosticProfile();

  if (allAttempts.length === 0) {
    return <EmptyState onStartSession={onStartSession} />;
  }

  const stats = computeStats(allAttempts);
  const classifyAccByPattern = computeClassifyAccuracy(allAttempts);
  const eloRating = eloSystem.getRating();
  const eloTrajectory = eloSystem.getTrajectory();
  const eloDiagnostics = eloSystem.getDiagnostics();
  const eloRecommended = eloSystem.getRecommendedRange();

  const fullDiag = allAttempts.length >= 5 ? analyzeFromSessions(allSessions) : null;
  const confusion = fullDiag?.confusion ?? null;
  const thinking = fullDiag?.thinking ?? null;

  return (
    <div className="h-full overflow-y-auto animate-fade-in">
      <div className="max-w-[1000px] mx-auto px-12 py-10 space-y-8">

        {/* ═══ S1: RATING CARD (hero) ═══ */}
        <RatingHeroCard
          rating={eloRating}
          trajectory={eloTrajectory}
          diagnostics={eloDiagnostics}
          confusion={confusion}
          thinking={thinking}
        />

        {/* ═══ ACTION BUTTONS ═══ */}
        <div className="flex items-center justify-center gap-3">
          {hasFailures && onRetryFailures && (
            <button
              onClick={onRetryFailures}
              className="rounded-md border border-failure/30 text-failure font-medium text-sm px-5 py-2.5 cursor-pointer transition-all duration-150 hover:bg-failure/5"
            >
              Retry Failures
            </button>
          )}
          {hasWeaknesses && onDrillWeaknesses && (
            <button
              onClick={onDrillWeaknesses}
              className="rounded-md border border-warning/30 text-warning font-medium text-sm px-5 py-2.5 cursor-pointer transition-all duration-150 hover:bg-warning/5"
            >
              Drill Weaknesses
            </button>
          )}
          <button
            onClick={onStartSession}
            className="rounded-md bg-accent text-white font-medium text-sm px-6 py-2.5 cursor-pointer transition-all duration-150 hover:brightness-110"
          >
            Start Session
          </button>
        </div>

        {/* ═══ S2: ELO LEAKS + RECOMMENDED PRACTICE (side by side) ═══ */}
        {(eloDiagnostics?.primaryLeak || true) && (
          <div className="grid grid-cols-2 gap-6">
            {/* Elo Leaks */}
            <div className="rounded-lg bg-surface p-6">
              <div className={`${SECTION} mb-4`}>Elo Leaks</div>
              {eloDiagnostics?.allLeaks && eloDiagnostics.allLeaks.length > 0 ? (
                <div className="space-y-3">
                  {eloDiagnostics.allLeaks.slice(0, 4).map(leak => (
                    <div key={leak.mode} className="flex items-center gap-3">
                      <span className="text-[11px] font-medium text-text-secondary bg-white/[0.04] rounded-full px-2.5 py-0.5 shrink-0 w-28 truncate text-center">{leak.mode}</span>
                      <div className="flex-1 h-1 bg-white/[0.04] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-failure/60 rounded-full"
                          style={{ width: `${Math.min(100, (leak.totalEloLost / (eloDiagnostics.allLeaks[0]?.totalEloLost || 1)) * 100)}%` }}
                        />
                      </div>
                      <span className="text-xs text-failure tabular-nums w-12 text-right font-medium">-{leak.totalEloLost}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-text-muted">No significant leaks detected yet.</p>
              )}
            </div>

            {/* Recommended Practice */}
            <div className="rounded-lg bg-surface p-6">
              <div className={`${SECTION} mb-4`}>Recommended Practice</div>
              <div className="space-y-3">
                {([
                  ['Warmup', eloRecommended.warmup, 'text-success bg-success/10'],
                  ['Comfortable', eloRecommended.comfortable, 'text-accent bg-accent/10'],
                  ['Stretch', eloRecommended.stretch, 'text-warning bg-warning/10'],
                ] as const).map(([label, range, style]) => (
                  <div key={label} className="flex items-center justify-between">
                    <span className={`text-[11px] font-medium rounded-full px-3 py-1 ${style}`}>{label}</span>
                    <span className="text-xs text-text-secondary tabular-nums">{range.min} &ndash; {range.max} Elo</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ═══ S3: DIAGNOSTIC PROFILE ═══ */}
        {profile && (
          <div className="rounded-lg bg-surface border-l-[3px] border-accent p-6 space-y-3">
            <div className="flex items-center gap-3">
              <div className={SECTION}>Diagnostic Profile</div>
              {profile.confidence === 'low' && (
                <span className="text-[10px] font-medium text-warning bg-warning/10 rounded-full px-2.5 py-0.5">
                  Preliminary
                </span>
              )}
              {profile.confidence === 'medium' && (
                <span className="text-[10px] font-medium text-accent bg-accent/10 rounded-full px-2.5 py-0.5">
                  {profile.problemCount} problems
                </span>
              )}
            </div>
            <p className="text-[15px] font-bold text-text-primary leading-[1.6]">{profile.primaryBottleneck}</p>
            <p className="text-[13px] text-text-secondary leading-[1.6]">{profile.evidence}</p>
            {profile.patternWeaknesses.length > 0 && (
              <div className="flex gap-2 flex-wrap pt-1">
                {profile.patternWeaknesses.map(p => (
                  <span key={p} className="text-[11px] font-medium text-failure bg-failure/10 rounded-full px-2.5 py-0.5">{p}</span>
                ))}
              </div>
            )}
            <div className="text-[12px] text-text-muted leading-[1.6]">
              Trajectory: <span className={
                profile.trajectory === 'improving' ? 'text-success' :
                profile.trajectory === 'declining' ? 'text-failure' :
                'text-warning'
              }>{profile.trajectory}</span> &mdash; {profile.trajectoryDetail}
            </div>
          </div>
        )}

        {/* What to work on next */}
        {profile?.nextAction && (
          <div className="rounded-lg bg-surface border-l-[3px] border-accent p-6">
            <div className={`${SECTION} mb-2 text-accent`}>What to Work On Next</div>
            <p className="text-sm text-text-primary leading-[1.6]">{profile.nextAction}</p>
            {profile.improvementAreas && (
              <p className="text-xs text-text-secondary mt-2 leading-[1.6]">{profile.improvementAreas}</p>
            )}
          </div>
        )}

        {/* ═══ S4: STATS ROW ═══ */}
        <div className="grid grid-cols-5 gap-4 py-2">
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

        {/* ═══ S5: PATTERN CLASSIFICATION ═══ */}
        {Object.keys(classifyAccByPattern).length > 0 && (
          <div>
            <div className={`${SECTION} mb-4`}>Pattern Classification</div>
            <div className="space-y-2.5">
              {Object.entries(classifyAccByPattern)
                .sort((a, b) => a[1].accuracy - b[1].accuracy)
                .map(([pattern, { accuracy, correct, total }]) => (
                  <div key={pattern} className="flex items-center gap-3">
                    <span className="text-xs text-text-secondary w-[120px] shrink-0 truncate">{pattern}</span>
                    <div className="flex-1 h-1 bg-white/[0.04] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          accuracy === 0 ? 'bg-failure' : accuracy < 50 ? 'bg-warning' : 'bg-success'
                        }`}
                        style={{ width: `${Math.max(accuracy, 2)}%` }}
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

        {/* ═══ S6: PATTERN CONFUSION ═══ */}
        {confusion && confusion.total >= 5 && (
          <PatternConfusionSection confusion={confusion} />
        )}

        {/* How You Think (thinking traces) */}
        {thinking && thinking.traces.length >= 5 && (
          <ThinkingTraceSection thinking={thinking} />
        )}

        {/* ═══ S7: SESSION HISTORY ═══ */}
        {allSessions.length > 0 && (
          <div>
            <div className={`${SECTION} mb-4`}>Session History</div>
            <div>
              {[...allSessions].reverse().map((s, i) => {
                const solved = s.problems.filter(p => p.result === 'solved').length;
                const correct = s.problems.filter(p => p.userPattern === p.actualPattern).length;
                const solveRate = s.problems.length > 0 ? Math.round((solved / s.problems.length) * 100) : 0;
                const classifyRate = s.problems.length > 0 ? Math.round((correct / s.problems.length) * 100) : 0;
                return (
                  <div key={s.sessionId} className={`flex items-center gap-6 py-2.5 text-[12px] ${i % 2 === 1 ? 'bg-white/[0.015]' : ''}`}>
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

        {/* Storage warning */}
        {isStorageNearFull() && (
          <div className="rounded-lg border border-warning/30 bg-warning/5 p-4 flex items-center justify-between">
            <span className="text-sm text-warning">Storage nearly full. Export your data to avoid losing progress.</span>
            <button onClick={handleExport} className="rounded-md bg-warning text-white font-medium text-sm px-4 py-1.5 cursor-pointer transition-all duration-150 hover:brightness-110">
              Export
            </button>
          </div>
        )}

        {importMsg && (
          <div className={`text-sm ${importMsg.isError ? 'text-failure' : 'text-success'}`}>{importMsg.text}</div>
        )}

        {/* Data import / export */}
        <div className="flex justify-end gap-4 pb-6">
          <input ref={fileInputRef} type="file" accept=".json" onChange={handleImport} className="hidden" />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="rounded-md border border-white/10 text-text-secondary font-medium text-xs px-4 py-1.5 cursor-pointer transition-all duration-150 hover:bg-white/5 hover:text-text-primary"
          >
            Import Data
          </button>
          <button onClick={handleExport} className="text-xs text-text-muted hover:text-text-secondary cursor-pointer transition-colors duration-150">
            Export Data (JSON)
          </button>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   S1: RATING HERO CARD
   ═══════════════════════════════════════════════════════════════ */

function RatingHeroCard({
  rating,
  trajectory,
  diagnostics,
  confusion,
  thinking,
}: {
  rating: RatingResult;
  trajectory: TrajectoryPoint[];
  diagnostics: Diagnostics | null;
  confusion: ConfusionMatrix | null;
  thinking: ThinkingTraceAnalysis | null;
}) {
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
      setShareMsg(copied ? 'Copied!' : 'Copy failed');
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

  const progressPct = Math.max(0, Math.min(100, ((rating.rating - 800) / (2400 - 800)) * 100));
  const percentile = getPercentile(rating.rating);
  const recentTrajectory = trajectory.slice(-8);

  const trendDelta = trajectory.length >= 2
    ? rating.rating - trajectory[0].rating + trajectory[0].delta
    : null;

  return (
    <div className="rounded-lg bg-surface p-6 space-y-5">
      {/* Centered rating */}
      <div className="text-center">
        <div className="text-[72px] font-bold tracking-tight text-accent leading-none tabular-nums">
          {rating.rating.toLocaleString()}
        </div>
        <div className="flex items-center justify-center gap-2 mt-2">
          <span className={`${SECTION}`}>Estimated Rating</span>
          {rating.totalAttempts <= 2 && (
            <span className="text-[10px] font-medium text-warning bg-warning/10 rounded-full px-2.5 py-0.5">Preliminary</span>
          )}
          {rating.totalAttempts >= 3 && rating.totalAttempts <= 4 && (
            <span className="text-[10px] font-medium text-accent bg-accent/10 rounded-full px-2.5 py-0.5">Early Estimate</span>
          )}
        </div>
      </div>

      {/* Progress bar */}
      <div className="px-6 space-y-1.5">
        {/* Percentile label positioned at user's location */}
        <div className="relative h-4">
          <span
            className="absolute text-[11px] font-medium text-accent -translate-x-1/2 tabular-nums"
            style={{ left: `${progressPct}%` }}
          >
            {percentile}
          </span>
        </div>
        <div className="h-1.5 bg-white/[0.04] rounded-full overflow-hidden">
          <div
            className="h-full bg-accent rounded-full transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <div className="flex justify-between text-[10px] text-text-muted tabular-nums">
          <span>800</span>
          <span>2400</span>
        </div>
      </div>

      {/* Stats row */}
      <div className="flex items-center justify-center gap-8 text-[13px]">
        <span className="text-text-muted">
          Confidence: <span className={rating.confidence === 'high' ? 'text-success' : rating.confidence === 'medium' ? 'text-accent' : 'text-warning'}>
            {rating.confidence.charAt(0).toUpperCase() + rating.confidence.slice(1)}
          </span>
          <span className="text-text-muted/60 ml-1">({rating.totalAttempts})</span>
        </span>
        <span className="text-text-muted">Solve: <span className="text-text-primary">{rating.solveRate}%</span></span>
        <span className="text-text-muted">Clean: <span className="text-text-primary">{rating.cleanRate}%</span></span>
        <span className="text-text-muted">Pattern Acc: <span className="text-text-primary">{rating.patternAccuracy}%</span></span>
        {trendDelta !== null && (
          <span className={trendDelta > 0 ? 'text-success' : trendDelta < 0 ? 'text-failure' : 'text-text-muted'}>
            {trendDelta > 0 ? '\u25B2' : trendDelta < 0 ? '\u25BC' : '\u2192'} {trendDelta > 0 ? '+' : ''}{Math.round(trendDelta)}
          </span>
        )}
      </div>

      {/* Trajectory mini chart */}
      {recentTrajectory.length >= 2 && (
        <div className="pt-3 border-t border-white/[0.04]">
          <div className="flex items-center justify-between mb-2">
            <div className={SECTION}>Rating Trajectory</div>
            <div className="flex items-center gap-2">
              {shareMsg && <span className="text-[11px] text-success">{shareMsg}</span>}
              <button
                onClick={handleCopy}
                disabled={generating}
                className="text-[10px] text-text-muted hover:text-text-secondary cursor-pointer transition-colors disabled:opacity-40"
              >
                {generating ? '...' : 'Copy Image'}
              </button>
              <button
                onClick={handleDownload}
                disabled={generating}
                className="text-[10px] text-text-muted hover:text-text-secondary cursor-pointer transition-colors disabled:opacity-40"
              >
                Download PNG
              </button>
            </div>
          </div>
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
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════ */

function EmptyState({ onStartSession }: { onStartSession: () => void }) {
  return (
    <div className="h-full flex items-center justify-center animate-fade-in">
      <div className="text-center max-w-md">
        <div className="text-[72px] font-bold tracking-tight text-text-muted elo-pulse leading-none mb-4">???</div>
        <h2 className="text-3xl font-semibold tracking-tight text-text-primary mb-3">RECURSE</h2>
        <p className="text-sm text-text-secondary mb-8 leading-relaxed">
          Complete a problem to get your rating.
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

/* ═══════════════════════════════════════════════════════════════
   PATTERN CONFUSION
   ═══════════════════════════════════════════════════════════════ */

function PatternConfusionSection({ confusion }: { confusion: ConfusionMatrix }) {
  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <div className={SECTION}>Pattern Confusion</div>
        <span className="text-[10px] text-text-muted tabular-nums">
          Overall accuracy: {Math.round(confusion.accuracy * 100)}% ({confusion.correct}/{confusion.total})
        </span>
      </div>

      {confusion.topConfusions.length > 0 && (
        <div className="space-y-2 mb-4">
          {confusion.topConfusions.slice(0, 6).map((c, i) => (
            <div key={i} className="flex items-center gap-2 text-sm">
              <span className="text-[11px] font-medium text-failure bg-failure/10 rounded-full px-2.5 py-0.5 shrink-0">{c.guessed}</span>
              <span className="text-text-muted text-xs">&rarr; was actually</span>
              <span className="text-[11px] font-medium text-accent bg-accent/10 rounded-full px-2.5 py-0.5 shrink-0">{c.actual}</span>
              <span className="text-[11px] text-text-muted tabular-nums">({c.count}x)</span>
              <span className="text-[10px] text-text-muted truncate ml-auto">{c.problems.join(', ')}</span>
            </div>
          ))}
        </div>
      )}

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

      {confusion.strongPatterns.length > 0 && (
        <div>
          <div className="text-[10px] font-medium text-success uppercase tracking-wider mb-2">Strong</div>
          <div className="flex gap-2 flex-wrap">
            {confusion.strongPatterns.map(p => (
              <span key={p} className="text-[11px] font-medium text-success bg-success/10 rounded-full px-2.5 py-0.5">{p}</span>
            ))}
            <span className="text-[10px] text-text-muted self-center">(never misidentified)</span>
          </div>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   THINKING TRACES
   ═══════════════════════════════════════════════════════════════ */

function ThinkingTraceSection({ thinking }: { thinking: ThinkingTraceAnalysis }) {
  const [expandedTrace, setExpandedTrace] = useState<string | null>(null);
  const { aggregate, behavioralProfile, traces } = thinking;

  return (
    <div>
      <div className={`${SECTION} mb-4`}>How You Think</div>

      <div className="flex gap-6 mb-4 text-xs">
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

      {behavioralProfile.length > 0 && (
        <div className="space-y-2 mb-4">
          {behavioralProfile.map((insight, i) => (
            <div key={i} className="flex items-start gap-2 text-sm text-text-secondary">
              <span className="text-accent mt-0.5 shrink-0">&#x2022;</span>
              <span className="leading-relaxed">{insight}</span>
            </div>
          ))}
        </div>
      )}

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

/* ═══════════════════════════════════════════════════════════════
   UTILITY
   ═══════════════════════════════════════════════════════════════ */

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

function StatCard({ label, value, color = 'text-text-primary' }: { label: string; value: string; color?: string }) {
  return (
    <div className="text-center">
      <div className={`text-[32px] font-semibold tracking-tight tabular-nums ${color}`}>{value}</div>
      <div className="text-[10px] text-text-muted uppercase tracking-[0.05em] mt-1">{label}</div>
    </div>
  );
}
