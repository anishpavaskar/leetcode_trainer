import { useState, useCallback, useRef, useEffect } from 'react';
import type { Problem, TutorMessage } from '../types';
import CodeEditor from './CodeEditor';
import Timer from './Timer';
import ProblemDescription from './ProblemDescription';
import TutorPanel from './TutorPanel';
import { useDraggable } from '../hooks/useDraggable';
import { executeCode, buildGodboltUrl } from '../lib/judge0';
import type { ExecutionResult } from '../lib/judge0';

interface SolvePhaseProps {
  problem: Problem;
  onComplete: (data: {
    code: string;
    timeSpent: number;
    result: 'solved' | 'stuck' | 'timed_out' | 'skipped';
    scratchNotes: string;
    tutorMessages: number;
    tutorTranscript: TutorMessage[];
  }) => void;
  timerDuration?: number;
  initialNotes?: string;
}

const FALLBACK_CODE = `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:

};`;

const MIN_PANEL_WIDTH = 120;

export default function SolvePhase({ problem, onComplete, timerDuration = 1800, initialNotes = '' }: SolvePhaseProps) {
  const [code, setCode] = useState(problem.starterCode || FALLBACK_CODE);
  const [notes, setNotes] = useState(initialNotes);
  const [elapsed, setElapsed] = useState(0);
  const [showProblem, setShowProblem] = useState(true);
  const [showTutor, setShowTutor] = useState(false);
  const [editorPercent, setEditorPercent] = useState(60);
  const [tutorMessages, setTutorMessages] = useState<TutorMessage[]>([]);
  const editorScratchRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  // Confirmation state
  const [confirming, setConfirming] = useState<'solved' | 'stuck' | 'skipped' | null>(null);
  const confirmTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Execution state
  const [running, setRunning] = useState(false);
  const [execResult, setExecResult] = useState<ExecutionResult | null>(null);
  const [execError, setExecError] = useState<string | null>(null);
  const [showOutput, setShowOutput] = useState(false);

  const verticalContainerRef = useRef<HTMLDivElement>(null);
  const { percent: problemPercent, handleDragStart: handleProblemDragStart, cursor: problemCursor } = useDraggable(
    verticalContainerRef,
    { axis: 'vertical', defaultPercent: 30, minPercent: 15, maxPercent: 60 },
  );

  const tutorUserCount = tutorMessages.filter(m => m.role === 'user').length;

  const handleTick = useCallback((remaining: number) => {
    setElapsed(timerDuration - remaining);
  }, [timerDuration]);

  const handleTimeUp = useCallback(() => {
    onComplete({
      code, timeSpent: timerDuration, result: 'timed_out', scratchNotes: notes,
      tutorMessages: tutorMessages.filter(m => m.role === 'user').length,
      tutorTranscript: tutorMessages,
    });
  }, [code, notes, timerDuration, onComplete, tutorMessages]);

  const submit = (result: 'solved' | 'stuck' | 'skipped') => {
    onComplete({
      code, timeSpent: elapsed, result, scratchNotes: notes,
      tutorMessages: tutorMessages.filter(m => m.role === 'user').length,
      tutorTranscript: tutorMessages,
    });
  };

  const requestConfirm = (result: 'solved' | 'stuck' | 'skipped') => {
    if (confirmTimer.current) clearTimeout(confirmTimer.current);
    setConfirming(result);
    confirmTimer.current = setTimeout(() => setConfirming(null), 3000);
  };

  const cancelConfirm = () => {
    if (confirmTimer.current) clearTimeout(confirmTimer.current);
    setConfirming(null);
  };

  const confirmSubmit = () => {
    if (confirmTimer.current) clearTimeout(confirmTimer.current);
    if (confirming) submit(confirming);
    setConfirming(null);
  };

  // Cleanup confirm timer on unmount
  useEffect(() => () => { if (confirmTimer.current) clearTimeout(confirmTimer.current); }, []);

  const submitRef = useRef<(() => void) | null>(null);
  submitRef.current = () => requestConfirm('solved');

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        submitRef.current?.();
      }
      if (e.key === 'Escape') {
        setShowProblem(prev => !prev);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const handleEditorDragStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    dragging.current = true;

    const onMove = (me: MouseEvent) => {
      if (!dragging.current || !editorScratchRef.current) return;
      const rect = editorScratchRef.current.getBoundingClientRect();
      const x = me.clientX - rect.left;
      const pct = (x / rect.width) * 100;
      const minPct = (MIN_PANEL_WIDTH / rect.width) * 100;
      const maxPct = 100 - minPct;
      setEditorPercent(Math.min(maxPct, Math.max(minPct, pct)));
    };

    const onUp = () => {
      dragging.current = false;
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  }, []);

  const handleRun = async () => {
    setRunning(true);
    setExecError(null);
    setExecResult(null);
    setShowOutput(true);
    try {
      const result = await executeCode(code);
      setExecResult(result);
    } catch (err) {
      setExecError(err instanceof Error ? err.message : 'Execution failed');
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="h-full flex flex-col animate-fade-in">
      {/* Top bar */}
      <div className="flex items-center justify-between px-5 py-2.5 border-b border-border bg-bg">
        <button
          onClick={() => setShowProblem(!showProblem)}
          className="text-sm text-text-secondary hover:text-text-primary cursor-pointer transition-colors duration-150 flex items-center gap-2"
        >
          <span className="text-[10px]">{showProblem ? '\u25BC' : '\u25B6'}</span>
          <span>{problem.title}</span>
          <span className="text-text-muted">#{problem.lcNumber}</span>
        </button>
        <div className="flex items-center gap-3">
          <button
            onClick={handleRun}
            disabled={running}
            className="rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer transition-all duration-150 bg-success/10 text-success border border-success/20 hover:bg-success/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
          >
            {running ? (
              <span className="animate-pulse">Compiling...</span>
            ) : (
              <><span>&#9654;</span> Run</>
            )}
          </button>
          <button
            onClick={() => setShowTutor(!showTutor)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer transition-all duration-150 flex items-center gap-1.5 ${
              showTutor
                ? 'bg-accent text-black'
                : 'border border-white/10 text-text-secondary hover:text-text-primary hover:bg-white/5'
            }`}
          >
            Tutor
            {tutorUserCount > 0 && (
              <span className={`text-[10px] rounded-full px-1.5 py-0.5 ${
                showTutor ? 'bg-black/20 text-black' : 'bg-accent/20 text-accent'
              }`}>
                {tutorUserCount}
              </span>
            )}
          </button>
          <Timer
            durationSeconds={timerDuration}
            onTimeUp={handleTimeUp}
            isRunning={true}
            onTick={handleTick}
          />
        </div>
      </div>

      {/* Main content area */}
      <div className="flex-1 flex min-h-0">
        <div className={`flex flex-col min-h-0 ${showTutor ? 'flex-1' : 'w-full'}`} ref={verticalContainerRef}>
          {showProblem && (
            <>
              <div style={{ height: `${problemPercent}%` }} className="min-h-0 overflow-y-auto px-5 py-3 bg-bg">
                <ProblemDescription problem={problem} maxHeight="" />
              </div>
              <div
                onMouseDown={handleProblemDragStart}
                className={`h-px bg-border hover:bg-accent ${problemCursor} shrink-0 transition-colors`}
              />
            </>
          )}

          <div className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 flex min-h-0" ref={editorScratchRef}>
              <div style={{ width: `${editorPercent}%` }} className="min-w-0">
                <CodeEditor value={code} onChange={setCode} />
              </div>
              <div
                onMouseDown={handleEditorDragStart}
                className="w-px bg-border hover:bg-accent cursor-col-resize shrink-0 transition-colors"
              />
              <div style={{ width: `${100 - editorPercent}%` }} className="min-w-0 flex flex-col">
                <div className="px-4 py-2 text-[11px] font-medium text-text-muted uppercase tracking-wider border-b border-border">
                  Scratchpad
                </div>
                <textarea
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="Work through examples, trace variables, think out loud..."
                  className="flex-1 p-4 bg-bg text-text-primary text-sm font-mono resize-none focus:outline-none placeholder:text-text-muted"
                />
              </div>
            </div>

            {/* Output panel */}
            {showOutput && (
              <div className="shrink-0 border-t border-border bg-code-bg max-h-[150px] overflow-y-auto">
                <div className="flex items-center justify-between px-4 py-1.5 border-b border-white/[0.03]">
                  <div className="flex items-center gap-3">
                    <span className="text-[11px] font-medium text-text-muted uppercase tracking-wider">Output</span>
                    {execResult && (
                      <span className={`text-[10px] font-medium rounded-full px-2 py-0.5 ${
                        execResult.status.id === 3 ? 'text-success bg-success/10' : 'text-failure bg-failure/10'
                      }`}>
                        {execResult.status.description}
                      </span>
                    )}
                    {execResult?.time && (
                      <span className="text-[10px] text-text-muted tabular-nums">{execResult.time}s</span>
                    )}
                    {execResult?.memory && (
                      <span className="text-[10px] text-text-muted tabular-nums">{Math.round(execResult.memory)}KB</span>
                    )}
                  </div>
                  <button
                    onClick={() => { setShowOutput(false); setExecResult(null); setExecError(null); }}
                    className="text-text-muted hover:text-text-secondary text-xs cursor-pointer transition-colors duration-150"
                  >
                    &times;
                  </button>
                </div>
                <div className="p-3">
                  {running && (
                    <div className="text-xs text-accent animate-pulse font-mono">Compiling and running...</div>
                  )}
                  {execError && (
                    <div className="space-y-2">
                      <div className="text-xs text-failure font-mono">{execError}</div>
                      <a
                        href={buildGodboltUrl(code)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-accent hover:underline"
                      >
                        Run on Compiler Explorer &#8599;
                      </a>
                    </div>
                  )}
                  {execResult && (
                    <div className="space-y-1">
                      {execResult.compile_output && (
                        <pre className="text-xs font-mono text-failure whitespace-pre-wrap">{execResult.compile_output}</pre>
                      )}
                      {execResult.stderr && (
                        <pre className="text-xs font-mono text-failure whitespace-pre-wrap">{execResult.stderr}</pre>
                      )}
                      {execResult.stdout && (
                        <pre className="text-xs font-mono text-text-primary whitespace-pre-wrap">{execResult.stdout}</pre>
                      )}
                      {!execResult.stdout && !execResult.stderr && !execResult.compile_output && (
                        <div className="text-xs text-text-muted font-mono">(no output)</div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {showTutor && (
          <>
            <div className="w-px bg-border shrink-0" />
            <div className="w-80 shrink-0">
              <TutorPanel
                problem={problem}
                currentCode={code}
                messages={tutorMessages}
                onMessagesChange={setTutorMessages}
              />
            </div>
          </>
        )}
      </div>

      {/* Action bar */}
      <div className="flex items-center gap-3 px-5 py-3 border-t border-border bg-bg">
        {confirming ? (
          <>
            <span className="text-sm text-text-secondary">
              {confirming === 'solved' ? 'Solved' : confirming === 'stuck' ? 'Stuck' : 'Skip'} &mdash; Are you sure?
            </span>
            <button
              onClick={confirmSubmit}
              className="rounded-md bg-accent text-black font-medium text-sm px-4 py-2 cursor-pointer transition-all duration-150 hover:brightness-110"
            >
              Yes, submit
            </button>
            <button
              onClick={cancelConfirm}
              className="rounded-md border border-white/10 text-text-secondary font-medium text-sm px-4 py-2 cursor-pointer transition-all duration-150 hover:bg-white/5 hover:text-text-primary"
            >
              Cancel
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => requestConfirm('solved')}
              className="rounded-md bg-success text-black font-medium text-sm px-5 py-2 cursor-pointer transition-all duration-150 hover:brightness-110"
            >
              Solved
            </button>
            <button
              onClick={() => requestConfirm('stuck')}
              className="rounded-md bg-failure text-white font-medium text-sm px-5 py-2 cursor-pointer transition-all duration-150 hover:brightness-110"
            >
              Stuck
            </button>
            <button
              onClick={() => requestConfirm('skipped')}
              className="rounded-md border border-white/10 text-text-secondary font-medium text-sm px-5 py-2 cursor-pointer transition-all duration-150 hover:bg-white/5 hover:text-text-primary"
            >
              Skip
            </button>
          </>
        )}
      </div>
    </div>
  );
}
