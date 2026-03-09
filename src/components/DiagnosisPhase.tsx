import React, { useEffect, useRef } from 'react';
import type { DiagnosisResult, PatternType } from '../types';
import { useDraggable } from '../hooks/useDraggable';

/** Find lines in the user's code that differ from the fixed version, highlight them */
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
      <div key={i} className={isChanged ? 'bg-[#1a0000]' : ''}>
        {line}{'\n'}
      </div>
    );
  });
}

/** Render fixed code with // FIXED: lines highlighted in amber */
function renderFixedCode(fixedCode: string): React.ReactNode {
  return fixedCode.split('\n').map((line, i) => {
    const isFixed = line.includes('// FIXED:');
    return (
      <div key={i} className={isFixed ? 'bg-[#1a1500]' : ''}>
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
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <div className="text-2xl font-mono text-accent animate-pulse mb-2">ANALYZING...</div>
          <p className="text-sm text-text-secondary font-mono">Diagnosing your solution</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="max-w-md text-center">
          <div className="text-lg font-mono text-failure mb-2">DIAGNOSIS FAILED</div>
          <p className="text-sm text-text-secondary font-mono mb-4">{error}</p>
          <div className="flex gap-3 justify-center">
            {onRetry && (
              <button
                onClick={onRetry}
                className="px-4 py-2 bg-accent text-black font-mono font-bold text-sm cursor-pointer hover:bg-amber-400"
              >
                RETRY
              </button>
            )}
            <button
              onClick={onNext}
              className="px-4 py-2 border border-border text-text-secondary font-mono text-sm cursor-pointer hover:text-text-primary"
            >
              SKIP DIAGNOSIS →
            </button>
            <button
              onClick={onEndSession}
              className="px-4 py-2 border border-border text-text-secondary font-mono text-sm cursor-pointer hover:text-text-primary"
            >
              END SESSION
            </button>
          </div>
        </div>
      </div>
    );
  }

  const failureModeColor = diagnosis.failureMode === 'CLEAN' ? 'text-success border-success' : 'text-failure border-failure';
  const showDiff = userCode && userCode.trim().length > 0 && diagnosis.correctedCode;

  return (
    <div className="h-full overflow-y-auto p-6">
      <div className="max-w-2xl mx-auto space-y-6">
        <h2 className="text-lg font-mono font-bold text-text-primary">DIAGNOSIS</h2>

        {/* Pattern check */}
        <div className="flex items-center gap-4">
          <span className="text-xs font-mono text-text-secondary uppercase">Pattern:</span>
          <span className="font-mono text-sm">
            {diagnosis.correctPattern}
          </span>
          <span className={`text-lg ${diagnosis.patternCorrect ? 'text-success' : 'text-failure'}`}>
            {diagnosis.patternCorrect ? '✓' : '✗'}
          </span>
          {!diagnosis.patternCorrect && (
            <span className="text-xs font-mono text-text-secondary">
              (you said: {userPattern})
            </span>
          )}
        </div>

        {/* Failure mode badge */}
        <div>
          <span className={`inline-block px-3 py-1 text-sm font-mono font-bold border ${failureModeColor}`}>
            {diagnosis.failureMode}
          </span>
        </div>

        {/* Approach assessment */}
        <div>
          <h3 className="text-xs font-mono text-text-secondary mb-2 uppercase tracking-wider">
            Approach Assessment
          </h3>
          <p className="text-sm text-text-primary leading-relaxed">
            {diagnosis.approachAssessment}
          </p>
        </div>

        {/* Code issues */}
        {diagnosis.codeIssues.length > 0 && (
          <div>
            <h3 className="text-xs font-mono text-text-secondary mb-2 uppercase tracking-wider">
              Code Issues
            </h3>
            <ul className="space-y-1">
              {diagnosis.codeIssues.map((issue, i) => (
                <li key={i} className="text-sm text-failure font-mono flex items-start gap-2">
                  <span className="text-text-secondary">•</span>
                  {issue}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Code diff — YOUR CODE vs FIX with draggable divider */}
        {showDiff && (
          <div>
            <h3 className="text-xs font-mono text-text-secondary mb-2 uppercase tracking-wider">
              Your Code vs Fix
            </h3>
            <div className="flex border border-border overflow-hidden" ref={diffContainerRef}>
              <div style={{ width: `${diffPercent}%` }} className="min-w-0">
                <div className="px-3 py-1.5 bg-failure/20 text-failure text-xs font-mono font-bold border-b border-border">
                  YOUR CODE
                </div>
                <pre className="p-3 text-xs font-mono text-text-primary overflow-x-auto max-h-80 overflow-y-auto bg-bg leading-relaxed">
                  {renderCodeWithHighlights(userCode!, diagnosis.correctedCode!)}
                </pre>
              </div>
              {/* Draggable divider */}
              <div
                onMouseDown={handleDiffDragStart}
                className={`w-1 bg-[#262626] hover:bg-accent ${diffCursor} shrink-0 transition-colors`}
              />
              <div style={{ width: `${100 - diffPercent}%` }} className="min-w-0">
                <div className="px-3 py-1.5 bg-success/20 text-success text-xs font-mono font-bold border-b border-border">
                  FIXED
                </div>
                <pre className="p-3 text-xs font-mono text-text-primary overflow-x-auto max-h-80 overflow-y-auto bg-bg leading-relaxed">
                  {renderFixedCode(diagnosis.correctedCode!)}
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* Key lesson */}
        <div className="border-l-2 border-accent pl-4">
          <h3 className="text-xs font-mono text-text-secondary mb-1 uppercase tracking-wider">
            Key Lesson
          </h3>
          <p className="text-sm text-accent font-mono font-bold">
            {diagnosis.lesson}
          </p>
        </div>

        {/* Optimal approach */}
        <div>
          <h3 className="text-xs font-mono text-text-secondary mb-2 uppercase tracking-wider">
            Optimal Approach
          </h3>
          <p className="text-sm text-text-primary leading-relaxed">
            {diagnosis.optimalApproach}
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-4">
          <button
            onClick={onNext}
            className="px-6 py-2 bg-accent text-black font-mono font-bold text-sm cursor-pointer hover:bg-amber-400"
          >
            NEXT PROBLEM →
          </button>
          <button
            onClick={onEndSession}
            className="px-4 py-2 border border-border text-text-secondary font-mono text-sm cursor-pointer hover:text-text-primary hover:border-text-secondary"
          >
            END SESSION
          </button>
        </div>
      </div>
    </div>
  );
}
