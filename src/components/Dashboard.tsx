import { useState, useRef, useEffect, useCallback } from 'react';
import type { ProblemAttempt } from '../types';
import { getSessions, getDiagnosticProfile, isStorageNearFull, exportAllData, importData } from '../lib/storage';
import { getPercentile } from '../lib/elo';
import type { EloRatingSystem, RatingResult, TrajectoryPoint, Diagnostics } from '../lib/elo';
import { generateRatingCard, copyRatingImage, downloadRatingImage, pickRoastLine } from '../lib/shareRating';
import { getTelemetryEvents } from '../lib/telemetry';
import { analyzeTelemetryBehavior, type TelemetryBehaviorAnalysis } from '../lib/telemetryAnalysis';
import { analyzeFromSessions } from '../lib/confusion-matrix';
import { computeIndependenceStats, type IndependenceStats } from '../lib/tutorDependency';
import type { ConfusionMatrix, ThinkingTraceAnalysis, ThinkingTrace, ThinkingStep } from '../lib/confusion-matrix';

interface DashboardProps {
  eloSystem: EloRatingSystem;
}

// ─── Shared constants ────────────────────────────────────────────
const SECTION = 'text-[12px] font-medium text-text-secondary uppercase tracking-[0.06em] mb-4';
const CARD = 'bg-surface rounded-lg p-6 border border-[rgba(240,246,252,0.06)] card-elevated';

// ─── Export handler ──────────────────────────────────────────────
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

// ─── Color helpers ───────────────────────────────────────────────
function rateColor(value: number, thresholds: [number, number] = [40, 60]): string {
  if (value < thresholds[0]) return 'text-failure';
  if (value <= thresholds[1]) return 'text-warning';
  return 'text-success';
}

function deltaColor(d: number): string {
  return d > 0 ? 'text-success' : d < 0 ? 'text-failure' : 'text-text-muted';
}

// ═══════════════════════════════════════════════════════════════════
//  MAIN DASHBOARD
// ═══════════════════════════════════════════════════════════════════

export default function Dashboard({ eloSystem }: DashboardProps) {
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
    return <EmptyState />;
  }

  const stats = computeStats(allAttempts);
  const independence = computeIndependenceStats(allAttempts);
  const classifyAccByPattern = computeClassifyAccuracy(allAttempts);
  const eloRating = eloSystem.getRating();
  const eloTrajectory = eloSystem.getTrajectory();
  const eloDiagnostics = eloSystem.getDiagnostics();
  const eloRecommended = eloSystem.getRecommendedRange();
  const behaviorAnalysis = analyzeTelemetryBehavior(getTelemetryEvents());

  const fullDiag = allAttempts.length >= 5 ? analyzeFromSessions(allSessions) : null;
  const confusion = fullDiag?.confusion ?? null;
  const thinking = fullDiag?.thinking ?? null;

  const storageWarning = isStorageNearFull();

  return (
    <div className="h-full overflow-y-auto animate-fade-in" style={{ background: 'radial-gradient(ellipse at top center, #161b22 0%, #0d1117 60%)' }}>
      <div className="w-full max-w-[1000px] mx-auto px-4 sm:px-8 md:px-12 py-12 space-y-12 animate-stagger">

        {/* ═══ S1: HERO RATING ═══ */}
        <HeroRating
          rating={eloRating}
          trajectory={eloTrajectory}
          diagnostics={eloDiagnostics}
          confusion={confusion}
          thinking={thinking}
          independenceRate={independence.independenceRate}
        />

        {/* ═══ S2: QUICK STATS ═══ */}
        <QuickStats stats={stats} independence={independence} />

        {/* ═══ S3: TWO-COLUMN (Elo Leaks + AI Diagnosis) ═══ */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <EloLeaksCard diagnostics={eloDiagnostics} />
          <AIDiagnosisCard profile={profile} />
        </div>

        {/* ═══ S3b: INDEPENDENCE BREAKDOWN ═══ */}
        {independence.total >= 3 && (
          <IndependenceCard independence={independence} sessions={allSessions} />
        )}

        {/* ═══ S3c: BEHAVIOR SIGNALS ═══ */}
        <BehaviorSignalsCard behavior={behaviorAnalysis} />

        {/* ═══ S4: RECOMMENDED PRACTICE ═══ */}
        <RecommendedPractice ranges={eloRecommended} />

        {/* ═══ S5: PATTERN CLASSIFICATION + CONFUSION ═══ */}
        {(Object.keys(classifyAccByPattern).length > 0 || confusion) && (
          <PatternSection
            classifyAccByPattern={classifyAccByPattern}
            confusion={confusion}
          />
        )}

        {/* ═══ S6: HOW YOU THINK ═══ */}
        {thinking && thinking.traces.length >= 5 && (
          <ThinkingSection thinking={thinking} />
        )}

        {/* ═══ S7: RATING HISTORY ═══ */}
        {eloTrajectory.length > 0 && (
          <RatingHistorySection trajectory={eloTrajectory} />
        )}

        {/* ═══ S8: PROBLEM TRACES ═══ */}
        {thinking && thinking.traces.length > 0 && (
          <ProblemTracesSection thinking={thinking} />
        )}

        {/* ═══ S9a: IMPLEMENTATION ERROR BREAKDOWN ═══ */}
        <ImplementationBreakdownSection attempts={allAttempts} />

        {/* ═══ S9b: PATTERN RECOVERY ═══ */}
        <PatternRecoverySection attempts={allAttempts} />

        {/* ═══ S10: SESSION HISTORY ═══ */}
        {allSessions.length > 0 && (
          <SessionHistorySection sessions={allSessions} />
        )}

        {/* Storage warning toast */}
        {storageWarning && (
          <div className="fixed bottom-6 right-6 rounded-lg border border-warning/30 bg-warning/10 backdrop-blur-sm p-4 flex items-center gap-4 z-50 shadow-lg">
            <span className="text-sm text-warning">Storage nearly full. Export your data.</span>
            <button onClick={handleExport} className="rounded-md bg-warning text-white font-medium text-xs px-3 py-1 cursor-pointer hover:brightness-110">
              Export
            </button>
          </div>
        )}

        {/* Import message */}
        {importMsg && (
          <div className={`text-sm text-center ${importMsg.isError ? 'text-failure' : 'text-success'}`}>{importMsg.text}</div>
        )}

        {/* ═══ BOTTOM: UTILITIES ═══ */}
        <div className="flex justify-center gap-6 pt-6 pb-10">
          <input ref={fileInputRef} type="file" accept=".json" onChange={handleImport} className="hidden" />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="text-xs text-text-muted hover:text-text-secondary cursor-pointer transition-colors duration-150"
          >
            Import Data
          </button>
          <span className="text-xs text-text-muted/30">|</span>
          <button onClick={handleExport} className="text-xs text-text-muted hover:text-text-secondary cursor-pointer transition-colors duration-150">
            Export Data
          </button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  S1: HERO RATING
// ═══════════════════════════════════════════════════════════════════

function HeroRating({
  rating,
  trajectory,
  diagnostics,
  confusion,
  thinking,
  independenceRate,
}: {
  rating: RatingResult;
  trajectory: TrajectoryPoint[];
  diagnostics: Diagnostics | null;
  confusion: ConfusionMatrix | null;
  thinking: ThinkingTraceAnalysis | null;
  independenceRate: number;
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
      independenceRate,
      roastLine,
    });
  };

  const handleCopy = async () => {
    setGenerating(true);
    try {
      const canvas = await buildCanvas();
      const copied = await copyRatingImage(canvas);
      setShareMsg(copied ? 'Copied!' : 'Copy failed');
    } catch {
      setShareMsg('Failed');
    } finally {
      setGenerating(false);
      setTimeout(() => setShareMsg(null), 2000);
    }
  };

  const handleDownload = async () => {
    setGenerating(true);
    try {
      const canvas = await buildCanvas();
      downloadRatingImage(canvas);
      setShareMsg('Downloaded');
    } catch {
      setShareMsg('Failed');
    } finally {
      setGenerating(false);
      setTimeout(() => setShareMsg(null), 2000);
    }
  };

  const progressPct = Math.max(0, Math.min(100, ((rating.rating - 800) / (2400 - 800)) * 100));
  const percentile = getPercentile(rating.rating);

  const trendDelta = trajectory.length >= 2
    ? rating.rating - trajectory[0].rating + trajectory[0].delta
    : null;

  const confidenceLabel = rating.totalAttempts <= 2
    ? 'Preliminary' : rating.confidence === 'low'
    ? 'Low' : rating.confidence === 'medium'
    ? 'Medium' : 'High';

  const confidenceColor = rating.totalAttempts <= 2
    ? 'text-warning bg-warning/10' : rating.confidence === 'high'
    ? 'text-success bg-success/10' : rating.confidence === 'medium'
    ? 'text-accent bg-accent/10' : 'text-warning bg-warning/10';

  return (
    <div className="text-center space-y-5 pt-4 pb-2 relative">
      {/* Glow behind rating */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] h-[200px] rounded-full animate-glow pointer-events-none"
        style={{ background: 'radial-gradient(ellipse, rgba(56,139,253,0.08) 0%, transparent 70%)' }}
      />

      {/* Rating number */}
      <div className="text-[72px] font-extrabold tracking-tight leading-none tabular-nums animate-hero-number relative" style={{ fontFamily: 'var(--font-display)', background: 'linear-gradient(135deg, #58a6ff, #388bfd)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
        {rating.rating.toLocaleString()}
      </div>

      {/* Label + confidence pill */}
      <div className="flex items-center justify-center gap-3 relative">
        <span className="text-[12px] font-medium text-text-secondary uppercase tracking-[0.06em]">
          Estimated Rating
        </span>
        <span className={`text-[10px] font-semibold rounded-full px-2.5 py-0.5 ${confidenceColor}`}>
          {confidenceLabel}
        </span>
      </div>

      {/* Progress bar */}
      <div className="max-w-md mx-auto space-y-1.5 relative">
        <div className="relative h-5">
          <span
            className="absolute text-[11px] font-semibold text-accent -translate-x-1/2 tabular-nums"
            style={{ left: `${progressPct}%` }}
          >
            {percentile}
          </span>
        </div>
        <div className="h-2.5 bg-white/[0.04] rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500 animate-bar-fill"
            style={{ width: `${progressPct}%`, background: 'linear-gradient(90deg, #388bfd, #58a6ff)' }}
          />
        </div>
        <div className="flex justify-between text-[10px] text-text-muted tabular-nums">
          <span>800</span>
          <span>2400</span>
        </div>
      </div>

      {/* Confidence + attempts */}
      <div className="text-[13px] text-text-muted relative">
        Confidence: <span className={rating.confidence === 'high' ? 'text-success' : rating.confidence === 'medium' ? 'text-accent' : 'text-warning'}>
          {confidenceLabel}
        </span>
        <span className="text-text-muted/50"> (&plusmn;{rating.rd})</span>
        <span className="text-text-muted/30 mx-2">|</span>
        {rating.totalAttempts} rated problems
      </div>

      {/* Trend */}
      {trendDelta !== null && (
        <div className={`text-[14px] font-semibold relative ${deltaColor(trendDelta)}`} style={{ fontFamily: 'var(--font-display)' }}>
          {trendDelta > 0 ? '\u25B2' : trendDelta < 0 ? '\u25BC' : '\u2192'} {trendDelta > 0 ? '+' : ''}{Math.round(trendDelta)} since first session
        </div>
      )}

      {/* Share buttons */}
      <div className="flex items-center justify-center gap-4 relative">
        {shareMsg && <span className="text-[11px] text-success font-medium">{shareMsg}</span>}
        <button
          onClick={handleCopy}
          disabled={generating}
          className="text-[11px] text-text-muted hover:text-accent cursor-pointer transition-colors disabled:opacity-40"
        >
          Copy Image
        </button>
        <span className="text-text-muted/30 text-[11px]">|</span>
        <button
          onClick={handleDownload}
          disabled={generating}
          className="text-[11px] text-text-muted hover:text-accent cursor-pointer transition-colors disabled:opacity-40"
        >
          Download PNG
        </button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  S2: QUICK STATS
// ═══════════════════════════════════════════════════════════════════

function QuickStats({ stats, independence }: { stats: Stats; independence: IndependenceStats }) {
  const solveRate = stats.total > 0 ? Math.round((stats.solved / stats.total) * 100) : 0;

  return (
    <div className="border-t border-b border-[rgba(240,246,252,0.06)] py-8">
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-4 sm:gap-0 justify-items-center">
        <StatCell label="Problems" value={String(stats.total)} />
        <StatCell label="Solve Rate" value={`${solveRate}%`} color={rateColor(solveRate)} />
        <StatCell label="Classify Acc" value={`${stats.classifyAccuracy}%`} color={rateColor(stats.classifyAccuracy)} />
        <StatCell label="Avg Time" value={`${stats.avgTime}m`} />
        <StatCell label="Independence" value={`${independence.independenceRate}%`} color={rateColor(independence.independenceRate, [40, 70])} />
      </div>
    </div>
  );
}

function StatCell({ label, value, color = 'text-text-primary' }: { label: string; value: string; color?: string }) {
  return (
    <div className="text-center">
      <div className={`text-[28px] font-bold tracking-tight tabular-nums leading-[1.2] ${color}`} style={{ fontFamily: 'var(--font-display)' }}>{value}</div>
      <div className="text-[11px] text-text-secondary uppercase tracking-[0.06em] mt-2.5">{label}</div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  S3 LEFT: ELO LEAKS
// ═══════════════════════════════════════════════════════════════════

function EloLeaksCard({ diagnostics }: { diagnostics: Diagnostics | null }) {
  const leaks = diagnostics?.allLeaks ?? [];
  const maxLoss = leaks[0]?.totalEloLost ?? 1;

  return (
    <div className={CARD}>
      <div className={SECTION}>Where You Leak Elo</div>

      {leaks.length > 0 ? (
        <div className="space-y-3">
          {leaks.slice(0, 5).map(leak => (
            <div key={leak.mode} className="flex items-center gap-3 min-h-[40px]">
              <span className="text-[11px] font-medium text-text-secondary bg-white/[0.04] rounded-full px-2.5 py-0.5 shrink-0 w-[120px] truncate text-center">
                {leak.mode}
              </span>
              <div className="flex-1 h-1 bg-white/[0.04] rounded-full overflow-hidden">
                <div
                  className="h-full bg-failure/60 rounded-full"
                  style={{ width: `${Math.min(100, (leak.totalEloLost / maxLoss) * 100)}%` }}
                />
              </div>
              <span className="text-xs text-failure tabular-nums w-[90px] text-right font-medium shrink-0">
                -{leak.totalEloLost} Elo ({leak.count}x)
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-text-muted">No leaks detected yet.</p>
      )}

      {/* Biggest loss / win */}
      {diagnostics && (diagnostics.biggestLosses.length > 0 || diagnostics.biggestWins.length > 0) && (
        <div className="mt-4 pt-4 border-t border-[rgba(240,246,252,0.06)] space-y-1.5">
          {diagnostics.biggestLosses[0] && (
            <div className="text-[12px] text-text-muted">
              Biggest loss: <span className="text-text-secondary">#{diagnostics.biggestLosses[0].problemId} {diagnostics.biggestLosses[0].title}</span>
              <span className="text-failure ml-1">({diagnostics.biggestLosses[0].delta > 0 ? '+' : ''}{diagnostics.biggestLosses[0].delta})</span>
            </div>
          )}
          {diagnostics.biggestWins[0] && (
            <div className="text-[12px] text-text-muted">
              Biggest win: <span className="text-text-secondary">#{diagnostics.biggestWins[0].problemId} {diagnostics.biggestWins[0].title}</span>
              <span className="text-success ml-1">(+{diagnostics.biggestWins[0].delta})</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  S3 RIGHT: AI DIAGNOSIS
// ═══════════════════════════════════════════════════════════════════

function AIDiagnosisCard({ profile }: { profile: ReturnType<typeof getDiagnosticProfile> }) {
  if (!profile) {
    return (
      <div className={`${CARD} border-l-[3px] border-l-accent`}>
        <div className={SECTION}>AI Diagnosis</div>
        <p className="text-xs text-text-muted">Complete more problems to unlock AI diagnosis.</p>
      </div>
    );
  }

  const trajColor = profile.trajectory === 'improving' ? 'bg-success' : profile.trajectory === 'declining' ? 'bg-failure' : 'bg-warning';
  const trajText = profile.trajectory === 'improving' ? 'text-success' : profile.trajectory === 'declining' ? 'text-failure' : 'text-warning';

  return (
    <div className={`${CARD} border-l-[3px] border-l-accent`}>
      <div className={SECTION}>AI Diagnosis</div>

      <p className="text-[14px] font-semibold text-text-primary leading-[1.4] mb-3">
        {profile.primaryBottleneck}
      </p>
      <p className="text-[13px] text-text-secondary leading-[1.6] mb-4">
        {profile.evidence}
      </p>

      {profile.patternWeaknesses.length > 0 && (
        <div className="flex gap-2 flex-wrap mb-3">
          {profile.patternWeaknesses.map(p => (
            <span key={p} className="text-[11px] font-medium text-failure bg-failure/10 rounded-full px-2.5 py-0.5">{p}</span>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2 text-[12px] text-text-muted mb-3">
        <span className={`w-2 h-2 rounded-full ${trajColor} shrink-0`} />
        <span className={trajText}>{profile.trajectory}</span>
        <span className="text-text-muted/60">&mdash; {profile.trajectoryDetail}</span>
      </div>

      {profile.nextAction && (
        <p className="text-[13px] text-text-secondary italic pt-3 border-t border-[rgba(240,246,252,0.06)]">
          {profile.nextAction}
        </p>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  S3b: INDEPENDENCE BREAKDOWN
// ═══════════════════════════════════════════════════════════════════

function IndependenceCard({ independence, sessions }: { independence: IndependenceStats; sessions: { problems: ProblemAttempt[] }[] }) {
  const { independent, nudge, guided, dependent, abandoned, independenceRate } = independence;
  const solvedTotal = independent + nudge + guided + dependent;

  // Trend: compare last 10 vs previous 10
  const allAttempts = sessions.flatMap(s => s.problems);
  const recent = allAttempts.slice(-10);
  const previous = allAttempts.slice(-20, -10);
  let trend: string | null = null;
  if (previous.length >= 5) {
    const prevStats = computeIndependenceStats(previous);
    const recentStats = computeIndependenceStats(recent);
    const diff = recentStats.independenceRate - prevStats.independenceRate;
    if (Math.abs(diff) >= 5) {
      trend = `${diff > 0 ? 'Improving' : 'Declining'}: ${prevStats.independenceRate}% \u2192 ${recentStats.independenceRate}% over last ${recent.length} problems`;
    }
  }

  const bars: { label: string; count: number; color: string }[] = [
    { label: 'Solo', count: independent, color: 'bg-success' },
    { label: 'Nudge', count: nudge, color: 'bg-accent' },
    { label: 'Guided', count: guided, color: 'bg-warning' },
    { label: 'Dependent', count: dependent, color: 'bg-failure' },
    { label: 'Abandoned', count: abandoned, color: 'bg-white/20' },
  ];

  const total = bars.reduce((s, b) => s + b.count, 0);

  return (
    <div className={CARD}>
      <div className={SECTION}>Independence Rate</div>

      {/* Stacked bar */}
      <div className="flex rounded-full overflow-hidden h-3 mb-4">
        {bars.map(b => b.count > 0 && (
          <div
            key={b.label}
            className={`${b.color} transition-all duration-300`}
            style={{ width: `${(b.count / total) * 100}%` }}
            title={`${b.label}: ${b.count}`}
          />
        ))}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs mb-4">
        {bars.map(b => b.count > 0 && (
          <div key={b.label} className="flex items-center gap-1.5">
            <div className={`w-2 h-2 rounded-full ${b.color}`} />
            <span className="text-text-secondary">
              {b.label}: {b.count}
              {solvedTotal > 0 && b.label !== 'Abandoned' && (
                <span className="text-text-muted"> ({Math.round((b.count / solvedTotal) * 100)}%)</span>
              )}
            </span>
          </div>
        ))}
      </div>

      {/* Rate + trend */}
      <div className="flex items-baseline gap-3">
        <span className={`text-2xl font-bold tabular-nums ${rateColor(independenceRate, [40, 70])}`} style={{ fontFamily: 'var(--font-display)' }}>
          {independenceRate}%
        </span>
        <span className="text-xs text-text-muted">solo or light-nudge solves</span>
      </div>

      {trend && (
        <div className="text-xs text-text-secondary mt-2">{trend}</div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  S3c: BEHAVIOR SIGNALS
// ═══════════════════════════════════════════════════════════════════

function formatSeconds(seconds: number | null): string {
  if (seconds === null) return '\u2014';
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return secs === 0 ? `${mins}m` : `${mins}m ${secs}s`;
}

function metricColor(value: number | null, goodWhenHigh: boolean): string {
  if (value === null) return 'text-text-muted';
  if (goodWhenHigh) {
    if (value >= 65) return 'text-success';
    if (value >= 40) return 'text-warning';
    return 'text-failure';
  }
  if (value <= 2) return 'text-success';
  if (value <= 4) return 'text-warning';
  return 'text-failure';
}

function durationColor(seconds: number | null, slowIsGood = true): string {
  if (seconds === null) return 'text-text-muted';
  if (slowIsGood) {
    if (seconds >= 90) return 'text-success';
    if (seconds >= 30) return 'text-warning';
    return 'text-failure';
  }
  if (seconds <= 180) return 'text-success';
  if (seconds <= 360) return 'text-warning';
  return 'text-failure';
}

function BehaviorSignalsCard({ behavior }: { behavior: TelemetryBehaviorAnalysis }) {
  return (
    <div className={CARD}>
      <div className="flex items-baseline justify-between gap-3 mb-4">
        <div className={SECTION}>Behavior Signals</div>
        <span className="text-[10px] text-text-muted tabular-nums">
          {behavior.completedAttempts} tracked attempts
        </span>
      </div>

      {behavior.completedAttempts === 0 ? (
        <p className="text-xs text-text-muted">
          Telemetry is live. Complete a fresh attempt to start unlocking behavior signals.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-5">
            <MiniStat
              label="Think Before Code"
              value={behavior.thinkBeforeCodeRate !== null ? `${behavior.thinkBeforeCodeRate}%` : '\u2014'}
              color={metricColor(behavior.thinkBeforeCodeRate, true)}
              suffix=" (60s+)"
            />
            <MiniStat
              label="Time To Edit"
              value={formatSeconds(behavior.medianTimeToFirstEditSeconds)}
              color={durationColor(behavior.medianTimeToFirstEditSeconds, true)}
            />
            <MiniStat
              label="Time To First Run"
              value={formatSeconds(behavior.medianTimeToFirstRunSeconds)}
              color={durationColor(behavior.medianTimeToFirstRunSeconds, false)}
            />
            <MiniStat
              label="Runs / Attempt"
              value={behavior.avgRunsPerAttempt !== null ? `${behavior.avgRunsPerAttempt}` : '\u2014'}
              color={metricColor(behavior.avgRunsPerAttempt, false)}
              suffix={behavior.avgHintsPerAttempt !== null ? ` (${behavior.avgHintsPerAttempt} hints)` : undefined}
            />
          </div>

          <div className="flex items-center gap-2 text-[12px] text-text-muted mb-4">
            <span className={`w-2 h-2 rounded-full ${metricColor(behavior.hintEscalationRate, false) === 'text-failure' ? 'bg-failure' : metricColor(behavior.hintEscalationRate, false) === 'text-warning' ? 'bg-warning' : 'bg-success'}`} />
            Tutor used in{' '}
            <span className={rateColor(100 - (behavior.hintEscalationRate ?? 0), [30, 60])}>
              {behavior.hintEscalationRate !== null ? `${behavior.hintEscalationRate}%` : '\u2014'}
            </span>
            {' '}of tracked attempts
          </div>

          <div className="space-y-2.5">
            {behavior.insights.map((insight, i) => (
              <div key={i} className="flex items-start gap-2.5">
                <span className="w-2 h-2 rounded-full mt-1.5 shrink-0 bg-accent" />
                <span className="text-[13px] text-text-secondary leading-[1.6]">{insight}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  S4: RECOMMENDED PRACTICE
// ═══════════════════════════════════════════════════════════════════

function RecommendedPractice({ ranges }: { ranges: ReturnType<typeof EloRatingSystem.prototype.getRecommendedRange> }) {
  return (
    <div>
      <div className={SECTION}>Recommended Practice</div>
      <div className="flex items-center justify-center gap-2 flex-wrap">
        <span className="text-[12px] font-medium text-success border border-success/30 rounded-full px-4 py-1.5 tabular-nums">
          Warmup {ranges.warmup.min}&ndash;{ranges.warmup.max}
        </span>
        <span className="text-[12px] font-medium text-white bg-accent rounded-full px-4 py-1.5 tabular-nums">
          Comfortable {ranges.comfortable.min}&ndash;{ranges.comfortable.max}
        </span>
        <span className="text-[12px] font-medium text-warning border border-warning/30 rounded-full px-4 py-1.5 tabular-nums">
          Stretch {ranges.stretch.min}&ndash;{ranges.stretch.max}
        </span>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  S5: PATTERN CLASSIFICATION + CONFUSION
// ═══════════════════════════════════════════════════════════════════

function PatternSection({
  classifyAccByPattern,
  confusion,
}: {
  classifyAccByPattern: Record<string, { accuracy: number; correct: number; total: number }>;
  confusion: ConfusionMatrix | null;
}) {
  const hasPatterns = Object.keys(classifyAccByPattern).length > 0;
  const hasConfusion = confusion && confusion.total >= 5;

  return (
    <div className={CARD}>
      <div className={`grid gap-6 md:gap-8 items-start ${hasPatterns && hasConfusion ? 'grid-cols-1 md:grid-cols-[55fr_45fr]' : ''}`}>
        {/* LEFT: Pattern bars */}
        {hasPatterns && (
          <div>
            <div className={SECTION}>Pattern Classification</div>
            <div className="space-y-2.5">
              {Object.entries(classifyAccByPattern)
                .sort((a, b) => a[1].accuracy - b[1].accuracy)
                .map(([pattern, { accuracy, correct, total }]) => {
                  const barColor = accuracy === 0 ? 'bg-failure'
                    : accuracy < 50 ? 'bg-warning'
                    : accuracy < 100 ? 'bg-accent'
                    : 'bg-success';
                  return (
                    <div key={pattern} className="flex items-center gap-3 min-h-[40px]">
                      <span className="text-xs text-text-secondary w-[120px] shrink-0 truncate">{pattern}</span>
                      <div className="flex-1 h-1 bg-white/[0.04] rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                          style={{ width: `${Math.max(accuracy, 2)}%` }}
                        />
                      </div>
                      <span className="text-xs text-text-muted w-[60px] text-right tabular-nums shrink-0">
                        {correct}/{total}
                      </span>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* RIGHT: Confusion data */}
        {hasConfusion && (
          <div className={hasPatterns ? 'md:border-l border-t md:border-t-0 border-[rgba(240,246,252,0.06)] pt-6 md:pt-0 md:pl-8' : ''}>
            <div className="flex items-baseline gap-2 mb-4">
              <span className="text-[12px] font-medium text-text-secondary uppercase tracking-[0.05em]">Confusion</span>
              <span className="text-[10px] text-text-muted tabular-nums">
                Accuracy: {Math.round(confusion!.accuracy * 100)}% ({confusion!.correct}/{confusion!.total})
              </span>
            </div>

            {/* Top confusions */}
            {confusion!.topConfusions.length > 0 && (
              <div className="space-y-2.5 mb-4">
                {confusion!.topConfusions.slice(0, 5).map((c, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs min-h-[36px]">
                    <span className="font-medium text-failure bg-failure/10 rounded-full px-2 py-0.5 shrink-0 w-[100px] text-center truncate">{c.guessed}</span>
                    <span className="text-text-muted shrink-0 w-5 text-center">&rarr;</span>
                    <span className="font-medium text-accent bg-accent/10 rounded-full px-2 py-0.5 shrink-0 w-[100px] text-center truncate">{c.actual}</span>
                    <span className="text-text-muted tabular-nums shrink-0">({c.count}x)</span>
                  </div>
                ))}
              </div>
            )}

            {/* Blind spots */}
            {confusion!.blindSpots.length > 0 && (
              <div className="border-t border-[rgba(240,246,252,0.06)] pt-3 mb-3">
                <div className="text-[10px] font-medium text-failure uppercase tracking-wider mb-2">Blind Spots</div>
                <div className="space-y-1.5">
                  {confusion!.blindSpots.slice(0, 3).map((bs, i) => {
                    const missRate = Math.round(bs.missRate * 100);
                    return (
                      <div key={i} className="text-xs text-text-secondary">
                        You miss <span className={`font-medium ${missRate > 50 ? 'text-failure' : 'text-text-primary'}`}>{bs.actual}</span>{' '}
                        {missRate}% of the time
                        <span className="text-text-muted/60"> (seen {bs.totalSeen}, missed {Math.round(bs.missRate * bs.totalSeen)})</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Strong patterns */}
            {confusion!.strongPatterns.length > 0 && (
              <div className="border-t border-[rgba(240,246,252,0.06)] pt-3">
                <div className="text-[10px] font-medium text-success uppercase tracking-wider mb-2">Strong</div>
                <div className="flex gap-2 flex-wrap items-center">
                  {confusion!.strongPatterns.map(p => (
                    <span key={p} className="text-[11px] font-medium text-success bg-success/10 rounded-full px-2.5 py-0.5">{p}</span>
                  ))}
                  <span className="text-[10px] text-text-muted">(never misidentified)</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  S6: HOW YOU THINK
// ═══════════════════════════════════════════════════════════════════

function ThinkingSection({ thinking }: { thinking: ThinkingTraceAnalysis }) {
  const [expanded, setExpanded] = useState(true);
  const { aggregate, behavioralProfile } = thinking;

  return (
    <div className={CARD}>
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-2 cursor-pointer"
      >
        <span className="text-[12px] font-medium text-text-secondary uppercase tracking-[0.05em]">How You Think</span>
        <span className="text-[10px] text-text-muted ml-auto">{expanded ? '\u25BC' : '\u25B6'}</span>
      </button>

      {expanded && (
        <div className="mt-4 space-y-5">
          {/* Mini stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <MiniStat
              label="Planning"
              value={`${aggregate.planningRate}%`}
              color={aggregate.planningRate < 50 ? 'text-failure' : aggregate.planningRate > 70 ? 'text-success' : 'text-warning'}
            />
            <MiniStat
              label="Pseudocode"
              value={`${aggregate.pseudocodeRate}%`}
              color={aggregate.pseudocodeRate >= 30 ? 'text-success' : 'text-warning'}
            />
            <MiniStat
              label="Rush Rate"
              value={`${aggregate.rushRate}%`}
              color={aggregate.rushRate > 20 ? 'text-failure' : aggregate.rushRate < 10 ? 'text-success' : 'text-warning'}
            />
            <MiniStat
              label="Pattern Acc"
              value={`${aggregate.patternAccuracy}%`}
              color={aggregate.patternAccuracy < 50 ? 'text-failure' : aggregate.patternAccuracy > 70 ? 'text-success' : 'text-warning'}
              suffix={aggregate.closeAccuracy > aggregate.patternAccuracy
                ? ` (${aggregate.closeAccuracy}% close)` : undefined}
            />
          </div>

          {/* Behavioral insights */}
          {behavioralProfile.length > 0 && (
            <div className="space-y-2">
              {behavioralProfile.map((insight, i) => {
                const dotColor = insight.includes('bottleneck') || insight.includes('skip') || insight.includes('rarely') || insight.includes('never') || insight.includes('rush')
                  ? 'bg-failure'
                  : insight.includes('strong') || insight.includes('consistently plan')
                  ? 'bg-success'
                  : 'bg-warning';
                return (
                  <div key={i} className="flex items-start gap-2.5">
                    <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${dotColor}`} />
                    <span className="text-[13px] text-text-secondary leading-[1.6]">{insight}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function MiniStat({ label, value, color, suffix }: { label: string; value: string; color: string; suffix?: string }) {
  return (
    <div className="text-center">
      <div className={`text-[20px] font-bold tabular-nums leading-[1.2] ${color}`} style={{ fontFamily: 'var(--font-display)' }}>{value}</div>
      <div className="text-[11px] text-text-secondary uppercase tracking-[0.06em] mt-2">
        {label}
        {suffix && <span className="text-text-muted/60 normal-case tracking-normal">{suffix}</span>}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  S7: RATING HISTORY
// ═══════════════════════════════════════════════════════════════════

function RatingHistorySection({ trajectory }: { trajectory: TrajectoryPoint[] }) {
  const [showAll, setShowAll] = useState(false);
  const items = showAll ? [...trajectory].reverse() : [...trajectory].reverse().slice(0, 10);

  const resultPill = (r: string) => {
    const color = r === 'solved' ? 'text-success bg-success/10' : r === 'partial' ? 'text-warning bg-warning/10' : 'text-failure bg-failure/10';
    return <span className={`text-[10px] font-medium rounded-full px-2 py-0.5 ${color}`}>{r}</span>;
  };

  return (
    <div className={CARD}>
      <div className={SECTION}>Rating History</div>
      <div>
        {items.map((pt, i) => (
          <div
            key={pt.attempt}
            className={`flex items-center gap-4 py-2.5 px-3 rounded text-[13px] transition-colors hover:bg-white/[0.02] min-h-[40px] ${
              i % 2 === 1 ? 'bg-white/[0.025]' : ''
            }`}
          >
            <span className="text-text-primary truncate flex-1 min-w-0">
              <span className="text-text-muted">#{pt.problemId}</span> {pt.title}
            </span>
            <span className="text-[11px] font-medium text-text-muted bg-white/[0.04] rounded-full px-2 py-0.5 tabular-nums shrink-0">
              ~{pt.problemElo}
            </span>
            {resultPill(pt.result)}
            <span className={`text-xs tabular-nums w-12 text-right font-medium shrink-0 ${deltaColor(pt.delta)}`}>
              {pt.delta > 0 ? '+' : ''}{pt.delta}
            </span>
          </div>
        ))}
      </div>
      {trajectory.length > 10 && !showAll && (
        <button
          onClick={() => setShowAll(true)}
          className="text-[11px] text-accent hover:underline cursor-pointer mt-3"
        >
          Show all ({trajectory.length})
        </button>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  S8: PROBLEM TRACES
// ═══════════════════════════════════════════════════════════════════

function ProblemTracesSection({ thinking }: { thinking: ThinkingTraceAnalysis }) {
  const [expanded, setExpanded] = useState(false);
  const [expandedTrace, setExpandedTrace] = useState<string | null>(null);
  const traces = thinking.traces;

  return (
    <div className={CARD}>
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-2 cursor-pointer"
      >
        <span className="text-[12px] font-medium text-text-secondary uppercase tracking-[0.05em]">Problem Traces</span>
        <span className="text-[11px] text-text-muted/60 ml-1">{traces.length} traced</span>
        <span className="text-[10px] text-text-muted ml-auto">{expanded ? '\u25BC' : '\u25B6'}</span>
      </button>

      {expanded && (
        <div className="mt-4 max-h-[400px] overflow-y-auto">
          {[...traces].reverse().map(trace => (
            <div key={trace.problemId}>
              <button
                onClick={() => setExpandedTrace(expandedTrace === trace.problemId ? null : trace.problemId)}
                className="w-full flex items-center gap-3 py-2.5 px-3 rounded text-xs text-text-secondary hover:bg-white/[0.02] cursor-pointer transition-colors"
              >
                <span className="text-[10px] text-text-muted shrink-0">{expandedTrace === trace.problemId ? '\u25BC' : '\u25B6'}</span>
                <span className="truncate flex-1 text-left text-[13px] text-text-primary">{trace.title}</span>
                <span className={`text-[10px] font-medium rounded-full px-2 py-0.5 shrink-0 ${
                  trace.result === 'solved' ? 'text-success bg-success/10' : 'text-failure bg-failure/10'
                }`}>
                  {trace.result}
                </span>
                <span className="text-[12px] text-text-muted truncate max-w-[200px] shrink-0">{trace.summary}</span>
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
    <div className="ml-8 pl-4 border-l border-white/[0.06] py-2 space-y-2">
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
          <span className="text-[10px] text-failure font-medium shrink-0">Critical failure:</span>
          <span className="text-[10px] text-text-secondary">{trace.failurePoint.description}</span>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  S9a: IMPLEMENTATION ERROR BREAKDOWN
// ═══════════════════════════════════════════════════════════════════

function ImplementationBreakdownSection({ attempts }: { attempts: ProblemAttempt[] }) {
  // Only show for attempts with implementation failures and structured data
  const implAttempts = attempts.filter(
    a => a.implementationCategory && a.implementationCategory !== 'not_applicable' && a.implementationCategory !== 'unknown'
  );
  if (implAttempts.length === 0) return null;

  // Aggregate implementation_category
  const catCounts: Record<string, number> = {};
  for (const a of implAttempts) {
    const cat = a.implementationCategory!;
    catCounts[cat] = (catCounts[cat] || 0) + 1;
  }
  const catSorted = Object.entries(catCounts).sort((a, b) => b[1] - a[1]);

  // Aggregate implementation_specific_error
  const errAttempts = attempts.filter(
    a => a.implementationSpecificError && a.implementationSpecificError !== 'not_applicable' && a.implementationSpecificError !== 'unknown'
  );
  const errCounts: Record<string, number> = {};
  for (const a of errAttempts) {
    const err = a.implementationSpecificError!;
    errCounts[err] = (errCounts[err] || 0) + 1;
  }
  const errSorted = Object.entries(errCounts).sort((a, b) => b[1] - a[1]);

  const fmtSnake = (s: string) => s.replace(/_/g, ' ').replace(/^./, c => c.toUpperCase());

  return (
    <div className={CARD}>
      <span className="text-[12px] font-medium text-text-secondary uppercase tracking-[0.05em]">Implementation Error Breakdown</span>
      <div className="mt-4 space-y-4">
        {/* Category breakdown */}
        <div className="space-y-1.5">
          {catSorted.map(([cat, count]) => {
            const maxCount = catSorted[0][1];
            const pct = Math.round((count / maxCount) * 100);
            return (
              <div key={cat} className="flex items-center gap-3 min-h-[32px]">
                <span className="text-xs text-text-secondary w-[140px] truncate shrink-0">{fmtSnake(cat)}</span>
                <div className="flex-1 h-2 rounded-full bg-white/[0.04] overflow-hidden">
                  <div className="h-full rounded-full bg-failure/60" style={{ width: `${pct}%` }} />
                </div>
                <span className="text-xs text-text-muted tabular-nums w-8 text-right shrink-0">{count}x</span>
              </div>
            );
          })}
        </div>

        {/* Specific errors */}
        {errSorted.length > 0 && (
          <div>
            <span className="text-[10px] text-text-muted uppercase tracking-wider">Specific errors</span>
            <div className="flex flex-wrap gap-2 mt-2">
              {errSorted.slice(0, 8).map(([err, count]) => (
                <span key={err} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-failure/10 text-failure text-xs">
                  {fmtSnake(err)}
                  <span className="text-failure/50 tabular-nums">{count}x</span>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  S9b: PATTERN RECOVERY
// ═══════════════════════════════════════════════════════════════════

function PatternRecoverySection({ attempts }: { attempts: ProblemAttempt[] }) {
  // Only show if we have any structured pattern outcome data
  const withOutcome = attempts.filter(a => a.patternOutcome);
  if (withOutcome.length === 0) return null;

  const counts: Record<string, number> = {};
  for (const a of withOutcome) {
    counts[a.patternOutcome!] = (counts[a.patternOutcome!] || 0) + 1;
  }

  const selfCorrected = counts['corrected_during_attempt'] || 0;
  const hintCorrected = counts['corrected_after_hint'] || 0;
  const neverCorrected = counts['never_corrected'] || 0;
  const correctImmediate = counts['correct_immediately'] || 0;

  const recoveryBySrc: Record<string, number> = {};
  for (const a of withOutcome) {
    if (a.recoverySource && a.recoverySource !== 'none' && a.recoverySource !== 'unknown') {
      recoveryBySrc[a.recoverySource] = (recoveryBySrc[a.recoverySource] || 0) + 1;
    }
  }

  return (
    <div className={CARD}>
      <span className="text-[12px] font-medium text-text-secondary uppercase tracking-[0.05em]">Pattern Recovery</span>
      <div className="mt-4 space-y-3">
        {/* Summary stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <RecoveryStat label="Correct immediately" value={correctImmediate} color="text-success" />
          <RecoveryStat label="Self-corrected" value={selfCorrected} color="text-success" />
          <RecoveryStat label="Needed hints" value={hintCorrected} color="text-warning" />
          <RecoveryStat label="Never corrected" value={neverCorrected} color="text-failure" />
        </div>

        {/* Recovery source breakdown */}
        {Object.keys(recoveryBySrc).length > 0 && (
          <div className="flex items-center gap-3 pt-2">
            <span className="text-[10px] text-text-muted uppercase tracking-wider shrink-0">Recovery via:</span>
            {Object.entries(recoveryBySrc).sort((a, b) => b[1] - a[1]).map(([src, count]) => (
              <span key={src} className="text-xs text-text-secondary">
                {src}: <span className="font-medium tabular-nums">{count}</span>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function RecoveryStat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="text-center py-2">
      <div className={`text-lg font-bold tabular-nums ${color}`} style={{ fontFamily: 'var(--font-display)' }}>
        {value}
      </div>
      <div className="text-[10px] text-text-muted mt-0.5">{label}</div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  S10: SESSION HISTORY
// ═══════════════════════════════════════════════════════════════════

function SessionHistorySection({ sessions }: { sessions: { sessionId: string; date: string; problems: ProblemAttempt[] }[] }) {
  const [expanded, setExpanded] = useState(false);
  const reversed = [...sessions].reverse();
  const items = expanded ? reversed : reversed.slice(0, 3);

  return (
    <div className={CARD}>
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-2 cursor-pointer mb-4"
      >
        <span className="text-[12px] font-medium text-text-secondary uppercase tracking-[0.05em]">Session History</span>
        <span className="text-[10px] text-text-muted ml-auto">{expanded ? '\u25BC' : '\u25B6'}</span>
      </button>

      <div>
        <div className="grid grid-cols-[7rem_1fr_5rem_5.5rem] items-center gap-4 px-3 pb-1.5 text-[10px] text-text-muted uppercase tracking-wider">
          <span className="text-left">Date</span>
          <span className="text-left">Count</span>
          <span className="text-right">Solved</span>
          <span className="text-right">Classified</span>
        </div>
        {items.map((s, i) => {
          const solved = s.problems.filter(p => p.result === 'solved').length;
          const correct = s.problems.filter(p => p.userPattern === p.actualPattern).length;
          const solveRate = s.problems.length > 0 ? Math.round((solved / s.problems.length) * 100) : 0;
          const classifyRate = s.problems.length > 0 ? Math.round((correct / s.problems.length) * 100) : 0;
          return (
            <div key={s.sessionId} className={`grid grid-cols-[7rem_1fr_5rem_5.5rem] items-center gap-4 py-2.5 px-3 rounded text-[13px] min-h-[40px] ${i % 2 === 1 ? 'bg-white/[0.025]' : ''}`}>
              <span className="text-text-muted tabular-nums font-mono truncate text-left">{s.date}</span>
              <span className="text-text-secondary truncate text-left">{s.problems.length} problems</span>
              <span className={`tabular-nums text-right ${rateColor(solveRate, [30, 70])}`}>
                {solveRate}%
              </span>
              <span className={`tabular-nums text-right ${rateColor(classifyRate, [30, 70])}`}>
                {classifyRate}%
              </span>
            </div>
          );
        })}
      </div>

      {sessions.length > 3 && !expanded && (
        <button
          onClick={() => setExpanded(true)}
          className="text-[11px] text-accent hover:underline cursor-pointer mt-3"
        >
          Show all ({sessions.length})
        </button>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  EMPTY STATE
// ═══════════════════════════════════════════════════════════════════

function EmptyState() {
  return (
    <div className="h-full flex items-center justify-center animate-fade-in" style={{ background: 'radial-gradient(ellipse at center, #161b22 0%, #0d1117 60%)' }}>
      <div className="text-center max-w-md relative">
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[200px] rounded-full pointer-events-none animate-glow"
          style={{ background: 'radial-gradient(ellipse, rgba(56,139,253,0.06) 0%, transparent 70%)' }}
        />
        <div className="text-[72px] font-extrabold tracking-tight leading-none mb-4 relative" style={{ fontFamily: 'var(--font-display)', background: 'linear-gradient(135deg, rgba(56,139,253,0.3), rgba(56,139,253,0.1))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>&mdash;</div>
        <h2 className="text-2xl font-bold tracking-tight text-text-primary mb-3 relative" style={{ fontFamily: 'var(--font-display)' }}>RECURSE</h2>
        <p className="text-sm text-text-secondary leading-relaxed relative">
          Complete a problem to get started. Use the Practice, Drill, or Random tabs above.
        </p>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  UTILITY FUNCTIONS
// ═══════════════════════════════════════════════════════════════════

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
