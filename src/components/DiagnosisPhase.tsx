import React, { useEffect, useRef } from 'react';
import type { DiagnosisResult, PatternType } from '../types';
import { useDraggable } from '../hooks/useDraggable';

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
                className="rounded-md bg-accent text-white font-medium text-sm px-5 py-2.5 cursor-pointer transition-all duration-150 hover:brightness-110"
              >
                Retry
              </button>
            )}
            <button
              onClick={onNext}
              className="rounded-md border border-white/10 text-text-secondary font-medium text-sm px-5 py-2.5 cursor-pointer transition-all duration-150 hover:bg-white/5"
            >
              Skip Diagnosis
            </button>
            <button
              onClick={onEndSession}
              className="rounded-md border border-white/10 text-text-secondary font-medium text-sm px-5 py-2.5 cursor-pointer transition-all duration-150 hover:bg-white/5"
            >
              End Session
            </button>
          </div>
        </div>
      </div>
    );
  }

  const showDiff = userCode && userCode.trim().length > 0 && diagnosis.correctedCode;

  return (
    <div className="h-full overflow-y-auto p-8 animate-fade-in">
      <div className="max-w-2xl mx-auto space-y-8">
        <h2 className="text-2xl font-semibold tracking-tight text-text-primary">Diagnosis</h2>
        {(problemElo || ratingDelta != null) && (
          <div className="flex items-center gap-4 text-xs text-text-muted">
            {problemElo && (
              <span>
                This was a <span className={`font-medium ${problemElo < 1400 ? 'text-success' : problemElo < 1700 ? 'text-accent' : problemElo < 2000 ? 'text-warning' : 'text-failure'}`}>{problemElo}</span> rated problem
              </span>
            )}
            {ratingDelta != null && (
              <span className={`font-semibold ${ratingDelta > 0 ? 'text-success' : ratingDelta < 0 ? 'text-failure' : 'text-text-muted'}`}>
                Rating: {ratingDelta > 0 ? '+' : ''}{ratingDelta.toFixed(1)}
              </span>
            )}
          </div>
        )}

        {/* Pattern check */}
        <div className="flex items-center gap-4">
          <span className="text-[11px] font-medium text-text-muted uppercase tracking-wider">Pattern:</span>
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

        {/* Failure mode badge */}
        <div>
          <span className={`inline-block text-[11px] font-medium rounded-full px-3 py-1 ${
            diagnosis.failureMode === 'CLEAN' ? 'text-success bg-success/10' : 'text-text-muted bg-white/[0.04]'
          }`}>
            {diagnosis.failureMode}
          </span>
        </div>

        {/* Approach assessment */}
        <div>
          <h3 className="text-[11px] font-medium text-text-muted mb-2 uppercase tracking-wider">
            Approach Assessment
          </h3>
          <p className="text-sm text-text-primary leading-relaxed">
            {diagnosis.approachAssessment}
          </p>
        </div>

        {/* Code issues */}
        {diagnosis.codeIssues.length > 0 && (
          <div>
            <h3 className="text-[11px] font-medium text-text-muted mb-2 uppercase tracking-wider">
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
            <h3 className="text-[11px] font-medium text-text-muted mb-2 uppercase tracking-wider">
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
        <div className="border-l-2 border-accent pl-4">
          <h3 className="text-[11px] font-medium text-text-muted mb-1 uppercase tracking-wider">
            Key Lesson
          </h3>
          <p className="text-sm text-accent font-medium">
            {diagnosis.lesson}
          </p>
        </div>

        {/* Optimal approach */}
        <div>
          <h3 className="text-[11px] font-medium text-text-muted mb-2 uppercase tracking-wider">
            Optimal Approach
          </h3>
          <p className="text-sm text-text-primary leading-relaxed">
            {diagnosis.optimalApproach}
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button
            onClick={onNext}
            className="rounded-md bg-accent text-white font-medium text-sm px-6 py-2.5 cursor-pointer transition-all duration-150 hover:brightness-110"
          >
            Next Problem
          </button>
          <button
            onClick={onEndSession}
            className="rounded-md border border-white/10 text-text-secondary font-medium text-sm px-5 py-2.5 cursor-pointer transition-all duration-150 hover:bg-white/5 hover:text-text-primary"
          >
            End Session
          </button>
        </div>
      </div>
    </div>
  );
}
