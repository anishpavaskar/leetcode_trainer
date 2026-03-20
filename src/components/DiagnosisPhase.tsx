import React, { useEffect, useRef, useMemo } from 'react';
import type { DiagnosisResult, PatternType, ProblemAttempt, PatternOutcome, TutorDependency } from '../types';
import { useDraggable } from '../hooks/useDraggable';
import { buildSingleTraceFromAttempt } from '../lib/confusion-matrix';
import type { ThinkingStep } from '../lib/confusion-matrix';
import { getTutorDependency } from '../lib/tutorDependency';

function renderCodeWithHighlights(userCode: string, fixedCode: string): React.ReactNode {
  const userLines = userCode.split('\n');
  const fixedLines = fixedCode.split('\n');
  const fixedSet = new Set(fixedLines.map(l => l.trimEnd()));

  return userLines.map((line, i) => {
    const trimmed = line.trimEnd();
    const isChanged = !fixedSet.has(trimmed) && trimmed.length > 0 &&
      !trimmed.startsWith('#include') && !trimmed.startsWith('using namespace') &&
      trimmed !== '{' && trimmed !== '}' && trimmed !== 'public:' && trimmed !== 'class Solution {' && trimmed !== '};';
    return (
      <div key={i} className={isChanged ? 'bg-failure/5' : ''}>
        {line}{'\n'}
      </div>
    );
  });
}

function renderFixedCode(fixedCode: string): React.ReactNode {
  return fixedCode.split('\n').map((line, i) => {
    const isFixed = line.includes('// FIXED:');
    return (
      <div key={i} className={isFixed ? 'bg-warning/5' : ''}>
        {line}{'\n'}
      </div>
    );
  });
}

/** Convert snake_case enum to readable label: "off_by_one" → "Off by one" */
function formatSnakeCase(s: string): string {
  return s.replace(/_/g, ' ').replace(/^./, c => c.toUpperCase());
}

/** Convert diagnosis pattern enum to readable: "dynamic_programming" → "Dynamic Programming" */
function formatPattern(s: string): string {
  return s.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

/** Convert failure_stage to readable label */
function formatFailureStage(stage: string): string {
  switch (stage) {
    case 'no_failure': return 'Clean';
    case 'pattern_recognition': return 'Pattern Recognition';
    case 'problem_understanding': return 'Problem Understanding';
    case 'approach_design': return 'Approach Design';
    case 'implementation': return 'Implementation';
    case 'debugging': return 'Debugging';
    case 'optimization': return 'Optimization';
    default: return formatSnakeCase(stage);
  }
}

function TutorDependencyPill({ dependency, messages }: { dependency: TutorDependency; messages: number }) {
  const config: Record<TutorDependency, { label: string; cls: string }> = {
    INDEPENDENT: { label: 'Solo solve', cls: 'text-success bg-success/10' },
    NUDGE: { label: `Small nudge (${messages} msg${messages !== 1 ? 's' : ''})`, cls: 'text-accent bg-accent/10' },
    GUIDED: { label: `Guided solve (${messages} msgs)`, cls: 'text-warning bg-warning/10' },
    DEPENDENT: { label: `Heavy assist (${messages} msgs)`, cls: 'text-failure bg-failure/10' },
    ABANDONED: { label: 'Assisted but stuck', cls: 'text-text-muted bg-white/[0.04]' },
  };
  const c = config[dependency];
  return (
    <span className={`inline-block text-[11px] font-medium rounded-full px-3 py-1 ${c.cls}`}>
      {c.label}
    </span>
  );
}

function PatternOutcomePill({ outcome }: { outcome: PatternOutcome }) {
  const config: Record<string, { label: string; cls: string }> = {
    correct_immediately: { label: 'Correct immediately', cls: 'text-success bg-success/10' },
    corrected_during_attempt: { label: 'Corrected during attempt', cls: 'text-success bg-success/10' },
    corrected_after_hint: { label: 'Corrected after hint', cls: 'text-warning bg-warning/10' },
    never_corrected: { label: 'Never corrected', cls: 'text-failure bg-failure/10' },
    hybrid_pattern: { label: 'Hybrid pattern', cls: 'text-accent bg-accent/10' },
    unknown: { label: 'Unknown', cls: 'text-text-muted bg-white/[0.04]' },
  };
  const c = config[outcome] || config.unknown;
  return (
    <span className={`inline-block text-[11px] font-medium rounded-full px-3 py-1 ${c.cls}`}>
      {c.label}
    </span>
  );
}

interface DiagnosisPhaseProps {
  diagnosis: DiagnosisResult;
  userPattern: PatternType;
  userCode?: string;
  loading: boolean;
  error: string | null;
  onNext: () => void;
  onEndSession: () => void;
  onRetry?: () => void;
  problemElo?: number;
  ratingDelta?: number | null;
  currentAttempt?: ProblemAttempt | null;
}

export default function DiagnosisPhase({
  diagnosis,
  userPattern,
  userCode,
  loading,
  error,
  onNext,
  onEndSession,
  onRetry,
  problemElo,
  ratingDelta,
  currentAttempt,
}: DiagnosisPhaseProps) {
  const diffContainerRef = useRef<HTMLDivElement>(null);
  const { percent: diffPercent, handleDragStart: handleDiffDragStart, cursor: diffCursor } = useDraggable(
    diffContainerRef,
    { axis: 'horizontal', defaultPercent: 50, minPercent: 30, maxPercent: 70 },
  );

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        onNext();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onNext]);

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center animate-fade-in">
        <div className="text-center">
          <div className="text-2xl font-semibold text-accent animate-pulse mb-2">Analyzing...</div>
          <p className="text-sm text-text-secondary">Diagnosing your solution</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-full flex items-center justify-center animate-fade-in">
        <div className="max-w-md text-center">
          <div className="text-xl font-semibold text-failure mb-3">Diagnosis Failed</div>
          <p className="text-sm text-text-secondary mb-6">{error}</p>
          <div className="flex gap-3 justify-center">
            {onRetry && (
              <button
                onClick={onRetry}
                className="rounded-md bg-accent text-white font-medium text-sm px-6 py-3 cursor-pointer transition-all duration-150 hover:brightness-110"
              >
                Retry
              </button>
            )}
            <button
              onClick={onNext}
              className="rounded-md border border-white/10 text-text-secondary font-medium text-sm px-6 py-3 cursor-pointer transition-all duration-150 hover:bg-white/5"
            >
              Skip Diagnosis
            </button>
            <button
              onClick={onEndSession}
              className="rounded-md border border-white/10 text-text-secondary font-medium text-sm px-6 py-3 cursor-pointer transition-all duration-150 hover:bg-white/5"
            >
              End Session
            </button>
          </div>
        </div>
      </div>
    );
  }

  const showDiff = userCode && userCode.trim().length > 0 && diagnosis.correctedCode;
  const sd = diagnosis.structuredDiagnosis;

  return (
    <div className="h-full overflow-y-auto p-10 animate-fade-in">
      <div className="max-w-2xl mx-auto space-y-10">
        <h2 className="text-2xl font-bold tracking-tight text-text-primary" style={{ fontFamily: 'var(--font-display)' }}>Diagnosis</h2>

        {/* Summary (structured) — shown at top when available */}
        {sd && (
          <p className="text-sm font-semibold text-text-primary leading-relaxed">
            {sd.summary}
          </p>
        )}

        {/* Elo + rating delta */}
        {(problemElo || ratingDelta != null) && (
          <div className="flex items-center gap-4 text-xs text-text-muted">
            {problemElo && (
              <span>
                This was a <span className={`font-medium ${problemElo < 1400 ? 'text-success' : problemElo < 1700 ? 'text-accent' : problemElo < 2000 ? 'text-warning' : 'text-failure'}`}>~{problemElo}</span> rated problem
              </span>
            )}
            {ratingDelta != null && (
              <span className={`font-semibold ${ratingDelta > 0 ? 'text-success' : ratingDelta < 0 ? 'text-failure' : 'text-text-muted'}`}>
                Rating: {ratingDelta > 0 ? '+' : ''}{ratingDelta.toFixed(1)}
              </span>
            )}
            {sd && (
              <span className="text-text-muted">
                Analysis confidence: {Math.round(sd.confidence * 100)}%
              </span>
            )}
          </div>
        )}

        {/* Tutor dependency pill */}
        {currentAttempt && (() => {
          const dep = currentAttempt.tutorDependency ?? getTutorDependency(currentAttempt.tutorMessages ?? 0, currentAttempt.result);
          return dep ? <TutorDependencyPill dependency={dep} messages={currentAttempt.tutorMessages ?? 0} /> : null;
        })()}

        {/* ── PATTERN ANALYSIS (structured) ── */}
        {sd ? (
          <div>
            <h3 className="text-[12px] font-medium text-text-secondary mb-3 uppercase tracking-wider">
              Pattern Analysis
            </h3>
            <div className="space-y-2">
              {/* Pattern flow */}
              <div className="flex items-center gap-2 flex-wrap text-sm">
                <span className="text-text-muted">You guessed:</span>
                <span className="font-medium text-text-primary">{formatPattern(sd.initial_pattern_guess)}</span>
                {sd.pattern_changed_during_attempt && (
                  <>
                    <span className="text-text-muted">&rarr;</span>
                    <span className="text-text-muted">Final code:</span>
                    <span className="font-medium text-text-primary">{formatPattern(sd.final_pattern_used)}</span>
                  </>
                )}
                <span className="text-text-muted">&rarr;</span>
                <span className="text-text-muted">Canonical:</span>
                <span className="font-medium text-accent">{formatPattern(sd.canonical_pattern)}</span>
              </div>

              {/* Pattern outcome pill */}
              <div className="flex items-center gap-3">
                <PatternOutcomePill outcome={sd.pattern_outcome} />
                {sd.recovery_source !== 'none' && sd.recovery_source !== 'unknown' && (
                  <span className="text-xs text-text-muted">Recovery: {sd.recovery_source}</span>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* Legacy pattern check */
          <div className="flex items-center gap-4">
            <span className="text-[12px] font-medium text-text-secondary uppercase tracking-wider">Pattern:</span>
            <span className="text-sm font-medium text-text-primary">
              {diagnosis.correctPattern}
            </span>
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${diagnosis.patternCorrect ? 'bg-success/20 text-success' : 'bg-failure/20 text-failure'}`}>
              {diagnosis.patternCorrect ? '\u2713' : '\u2717'}
            </span>
            {!diagnosis.patternCorrect && (
              <span className="text-xs text-text-muted">
                (you said: {userPattern})
              </span>
            )}
          </div>
        )}

        {/* ── FAILURE ANALYSIS (structured) ── */}
        {sd ? (
          <div>
            <h3 className="text-[12px] font-medium text-text-secondary mb-3 uppercase tracking-wider">
              Failure Analysis
            </h3>
            {sd.failure_stage === 'no_failure' ? (
              <span className="inline-block text-[11px] font-medium rounded-full px-3 py-1 text-success bg-success/10">
                CLEAN
              </span>
            ) : (
              <div className="space-y-2">
                {/* Primary failure */}
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-block text-[11px] font-medium rounded-full px-3 py-1 text-failure bg-failure/10">
                    {formatFailureStage(sd.failure_stage)}
                  </span>
                  {sd.implementation_category !== 'not_applicable' && sd.implementation_category !== 'unknown' && (
                    <>
                      <span className="text-text-muted text-xs">&rarr;</span>
                      <span className="text-xs text-text-secondary">{formatSnakeCase(sd.implementation_category)}</span>
                    </>
                  )}
                  {sd.implementation_specific_error !== 'not_applicable' && sd.implementation_specific_error !== 'unknown' && (
                    <>
                      <span className="text-text-muted text-xs">&rarr;</span>
                      <span className="text-xs font-medium text-warning">{formatSnakeCase(sd.implementation_specific_error)}</span>
                    </>
                  )}
                </div>

                {/* Secondary failures */}
                {sd.secondary_failures.length > 0 && (
                  <div className="pl-4 space-y-1">
                    {sd.secondary_failures.map((sf, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs text-text-muted">
                        <span>Also:</span>
                        <span>{formatFailureStage(sf.stage)}</span>
                        {sf.category !== 'unknown' && sf.category !== 'not_applicable' && (
                          <>
                            <span>&rarr;</span>
                            <span>{formatSnakeCase(sf.category)}</span>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          /* Legacy failure mode badge */
          <div>
            <span className={`inline-block text-[11px] font-medium rounded-full px-3 py-1 ${
              diagnosis.failureMode === 'CLEAN' ? 'text-success bg-success/10' : 'text-text-muted bg-white/[0.04]'
            }`}>
              {diagnosis.failureMode}
            </span>
          </div>
        )}

        {/* ── EVIDENCE (structured) ── */}
        {sd && sd.evidence.length > 0 && (
          <div>
            <h3 className="text-[12px] font-medium text-text-secondary mb-2 uppercase tracking-wider">
              Evidence
            </h3>
            <ul className="space-y-1.5">
              {sd.evidence.map((bullet, i) => (
                <li key={i} className="text-[13px] text-text-secondary flex items-start gap-2">
                  <span className="text-accent mt-0.5 shrink-0">&bull;</span>
                  {bullet}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Approach assessment (legacy — shown when no structured data) */}
        {!sd && diagnosis.approachAssessment && (
          <div>
            <h3 className="text-[12px] font-medium text-text-secondary mb-2 uppercase tracking-wider">
              Approach Assessment
            </h3>
            <p className="text-sm text-text-primary leading-relaxed">
              {diagnosis.approachAssessment}
            </p>
          </div>
        )}

        {/* Code issues */}
        {diagnosis.codeIssues.length > 0 && (
          <div>
            <h3 className="text-[12px] font-medium text-text-secondary mb-2 uppercase tracking-wider">
              Code Issues
            </h3>
            <ul className="space-y-1.5">
              {diagnosis.codeIssues.map((issue, i) => (
                <li key={i} className="text-sm text-text-secondary flex items-start gap-2">
                  <span className="text-failure mt-0.5">-</span>
                  {issue}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Code diff */}
        {showDiff && (
          <div>
            <h3 className="text-[12px] font-medium text-text-secondary mb-2 uppercase tracking-wider">
              Your Code vs Fix
            </h3>
            <div className="flex rounded-lg border border-white/6 overflow-hidden" ref={diffContainerRef}>
              <div style={{ width: `${diffPercent}%` }} className="min-w-0">
                <div className="px-4 py-2 bg-failure/10 text-failure text-[11px] font-medium border-b border-white/6">
                  Your Code
                </div>
                <pre className="p-4 text-xs font-mono text-text-primary overflow-x-auto max-h-80 overflow-y-auto bg-code-bg leading-relaxed">
                  {renderCodeWithHighlights(userCode!, diagnosis.correctedCode!)}
                </pre>
              </div>
              <div
                onMouseDown={handleDiffDragStart}
                className={`w-px bg-border hover:bg-accent ${diffCursor} shrink-0 transition-colors`}
              />
              <div style={{ width: `${100 - diffPercent}%` }} className="min-w-0">
                <div className="px-4 py-2 bg-success/10 text-success text-[11px] font-medium border-b border-white/6">
                  Fixed
                </div>
                <pre className="p-4 text-xs font-mono text-text-primary overflow-x-auto max-h-80 overflow-y-auto bg-code-bg leading-relaxed">
                  {renderFixedCode(diagnosis.correctedCode!)}
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* Key lesson */}
        <div className="border-l-3 border-accent pl-4">
          <h3 className="text-[12px] font-medium text-text-secondary mb-1 uppercase tracking-wider">
            Key Lesson
          </h3>
          <p className="text-sm text-accent font-medium">
            {diagnosis.lesson}
          </p>
        </div>

        {/* Optimal approach */}
        <div>
          <h3 className="text-[12px] font-medium text-text-secondary mb-2 uppercase tracking-wider">
            Optimal Approach
          </h3>
          <p className="text-sm text-text-primary leading-relaxed">
            {diagnosis.optimalApproach}
          </p>
        </div>

        {/* Thinking trace */}
        {currentAttempt && (
          <ThinkingTraceDisplay attempt={currentAttempt} problemElo={problemElo ?? null} />
        )}

        {/* Actions */}
        <div className="flex gap-3 pt-4">
          <button
            onClick={onNext}
            className="rounded-md bg-accent text-white font-medium text-sm px-8 py-3 cursor-pointer transition-all duration-150 hover:brightness-110"
          >
            Next Problem
          </button>
          <button
            onClick={onEndSession}
            className="rounded-md border border-white/10 text-text-secondary font-medium text-sm px-6 py-3 cursor-pointer transition-all duration-150 hover:bg-white/5 hover:text-text-primary"
          >
            End Session
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Thinking Trace Display ─────────────────────────────────────

function ThinkingTraceDisplay({ attempt, problemElo }: { attempt: ProblemAttempt; problemElo: number | null }) {
  const trace = useMemo(() => buildSingleTraceFromAttempt(attempt, problemElo), [attempt, problemElo]);

  const qualityDot = (q?: ThinkingStep['quality']) => {
    if (q === 'strong') return 'bg-success';
    if (q === 'weak') return 'bg-failure';
    return 'bg-warning';
  };

  return (
    <div>
      <h3 className="text-[12px] font-medium text-text-secondary mb-3 uppercase tracking-wider">
        Your Thinking Trace
      </h3>
      <div className="text-xs text-text-secondary mb-3">{trace.summary}</div>

      {/* Vertical timeline */}
      <div className="pl-3 border-l-2 border-white/[0.06] space-y-3">
        {trace.steps.map((step, i) => (
          <div key={i} className="flex items-start gap-2.5 relative">
            {/* Dot on the timeline line */}
            <div className={`w-2.5 h-2.5 rounded-full shrink-0 mt-0.5 -ml-[calc(0.75rem+1.25px)] ${qualityDot(step.quality)}`} />
            <div className="min-w-0">
              <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider">{step.phase}</span>
              <p className="text-xs text-text-secondary leading-relaxed mt-0.5">{step.description}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Failure point callout */}
      {trace.failurePoint && (
        <div className="mt-3 rounded-md bg-failure/5 border border-failure/10 px-4 py-2.5 flex items-start gap-2">
          <span className="text-failure text-xs font-semibold shrink-0">Critical failure:</span>
          <span className="text-xs text-text-secondary">{trace.failurePoint.description}</span>
        </div>
      )}
    </div>
  );
}
