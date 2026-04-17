import { useState, useCallback, useRef, useEffect } from 'react';
import type { AttemptTelemetryEventType, Problem, TutorMessage } from '../types';
import CodeEditor from './CodeEditor';
import Timer from './Timer';
import ProblemDescription from './ProblemDescription';
import TutorPanel from './TutorPanel';
import { executeCode, buildGodboltUrl } from '../lib/judge0';
import type { ExecutionResult } from '../lib/judge0';
import { useProblemStarterCode } from '../hooks/useProblemStarterCode';
import { useProblemDescription } from '../hooks/useProblemDescription';

interface SolvePhaseProps {
  problem: Problem;
  onComplete: (data: {
    code: string;
    timeSpent: number;
    result: 'solved' | 'stuck' | 'timed_out' | 'skipped';
    scratchNotes: string;
    tutorMessages: number;
    tutorTranscript: TutorMessage[];
    runCount: number;
    hadRun: boolean;
  }) => void;
  timerDuration?: number;
  initialNotes?: string;
  onTelemetryEvent?: (
    eventType: AttemptTelemetryEventType,
    payload?: Record<string, unknown>,
  ) => void;
}

const MIN_COL_PX = 180;
const OUTPUT_MIN = 100;
const OUTPUT_MAX = 400;
const OUTPUT_DEFAULT = 200;
const OUTPUT_COLLAPSED = 32;

function useRelativeTime(timestamp: number | null) {
  const [, setTick] = useState(0);
  useEffect(() => {
    if (timestamp === null) return;
    const id = setInterval(() => setTick(t => t + 1), 30_000);
    return () => clearInterval(id);
  }, [timestamp]);

  if (timestamp === null) return null;
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 5) return 'just now';
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  return `${minutes}m ago`;
}

/* ---------- Column resize hook ---------- */
function useColumnResize(
  containerRef: React.RefObject<HTMLElement | null>,
  defaults: [number, number, number], // percentages summing to 100
) {
  const [cols, setCols] = useState(defaults);
  const dragging = useRef<number | null>(null); // which divider (0 = left|center, 1 = center|right)

  const handleDragStart = useCallback((dividerIndex: number) => (e: React.MouseEvent) => {
    e.preventDefault();
    dragging.current = dividerIndex;

    const onMove = (me: MouseEvent) => {
      if (dragging.current === null || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = me.clientX - rect.left;
      const totalW = rect.width;
      const minPct = (MIN_COL_PX / totalW) * 100;

      setCols(prev => {
        const next = [...prev];
        if (dragging.current === 0) {
          // Dragging left|center divider
          let newLeft = (x / totalW) * 100;
          newLeft = Math.max(minPct, Math.min(newLeft, 100 - prev[2] - minPct));
          next[0] = newLeft;
          next[1] = 100 - newLeft - prev[2];
        } else {
          // Dragging center|right divider
          let rightStart = (x / totalW) * 100;
          let newRight = 100 - rightStart;
          newRight = Math.max(minPct, Math.min(newRight, 100 - prev[0] - minPct));
          next[2] = newRight;
          next[1] = 100 - prev[0] - newRight;
        }
        // Clamp center
        if (next[1] < minPct) return prev;
        return next as [number, number, number];
      });
    };

    const onUp = () => {
      dragging.current = null;
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  }, [containerRef]);

  return { cols, handleDragStart };
}

export default function SolvePhase({
  problem,
  onComplete,
  timerDuration = 1800,
  initialNotes = '',
  onTelemetryEvent,
}: SolvePhaseProps) {
  const { code: starterCode } = useProblemStarterCode({
    id: problem.lcNumber,
    title: problem.title,
    difficulty: problem.difficulty,
    topicTags: problem.pattern,
    starterCode: problem.starterCode,
  });
  const { description, loading: descLoading } = useProblemDescription({
    id: problem.lcNumber,
    title: problem.title,
    difficulty: problem.difficulty,
    topicTags: problem.pattern,
    description: problem.description,
  });
  const [code, setCode] = useState(starterCode);
  const [notes, setNotes] = useState(initialNotes);
  const [elapsed, setElapsed] = useState(0);
  const [centerTab, setCenterTab] = useState<'code' | 'scratch'>('code');
  const [tutorMessages, setTutorMessages] = useState<TutorMessage[]>([]);
  const [showTutor, setShowTutor] = useState(true);
  const [isNarrow, setIsNarrow] = useState(false);

  // Confirmation state
  const [confirming, setConfirming] = useState<'solved' | 'stuck' | 'skipped' | null>(null);
  const [confirmMsg, setConfirmMsg] = useState<string | null>(null);
  const confirmTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Execution state
  const [running, setRunning] = useState(false);
  const [hasRun, setHasRun] = useState(false);
  const [execResult, setExecResult] = useState<ExecutionResult | null>(null);
  const [execError, setExecError] = useState<string | null>(null);
  const [outputExpanded, setOutputExpanded] = useState(false);
  const [outputHeight, setOutputHeight] = useState(OUTPUT_DEFAULT);
  const [runCount, setRunCount] = useState(0);
  const runIdRef = useRef(0);
  const [runTimestamp, setRunTimestamp] = useState<number | null>(null);
  const [codeChangedSinceRun, setCodeChangedSinceRun] = useState(false);
  const codeAtLastRun = useRef<string | null>(null);
  const outputDragging = useRef(false);
  const firstEditTracked = useRef(false);

  const relativeTime = useRelativeTime(runTimestamp);

  // Column resize
  const columnsRef = useRef<HTMLDivElement>(null);
  const { cols, handleDragStart: handleColDragStart } = useColumnResize(
    columnsRef,
    [25, 45, 30],
  );

  const tutorUserCount = tutorMessages.filter(m => m.role === 'user').length;

  // Responsive: detect narrow viewport
  useEffect(() => {
    const check = () => setIsNarrow(window.innerWidth < 1200);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Track code changes after a run
  const handleCodeChange = useCallback((newCode: string) => {
    if (!firstEditTracked.current) {
      firstEditTracked.current = true;
      onTelemetryEvent?.('first_edit', {
        codeLength: newCode.length,
        elapsedSeconds: elapsed,
        activeTab: centerTab,
      });
    }
    setCode(newCode);
    if (codeAtLastRun.current !== null && newCode !== codeAtLastRun.current) {
      setCodeChangedSinceRun(true);
    }
  }, [centerTab, elapsed, onTelemetryEvent]);

  const handleTick = useCallback((remaining: number) => {
    setElapsed(timerDuration - remaining);
  }, [timerDuration]);

  const handleTimeUp = useCallback(() => {
    onComplete({
      code, timeSpent: timerDuration, result: 'timed_out', scratchNotes: notes,
      tutorMessages: tutorMessages.filter(m => m.role === 'user').length,
      tutorTranscript: tutorMessages,
      runCount,
      hadRun: hasRun,
    });
  }, [code, notes, timerDuration, onComplete, tutorMessages, runCount, hasRun]);

  const submit = (result: 'solved' | 'stuck' | 'skipped') => {
    onComplete({
      code, timeSpent: elapsed, result, scratchNotes: notes,
      tutorMessages: tutorMessages.filter(m => m.role === 'user').length,
      tutorTranscript: tutorMessages,
      runCount,
      hadRun: hasRun,
    });
  };

  const hasExecError = execResult
    ? (execResult.status.id !== 3 || !!execResult.compile_output)
    : !!execError;

  const requestConfirm = (result: 'solved' | 'stuck' | 'skipped') => {
    if (confirmTimer.current) clearTimeout(confirmTimer.current);

    if (result === 'solved') {
      if (!hasRun) {
        setConfirmMsg('Run your code first to verify it works');
        confirmTimer.current = setTimeout(() => setConfirmMsg(null), 3000);
        return;
      }
      if (hasExecError) {
        setConfirmMsg('Your code has errors \u2014 submit anyway?');
        setConfirming(result);
        confirmTimer.current = setTimeout(() => { setConfirming(null); setConfirmMsg(null); }, 5000);
        return;
      }
    }

    setConfirmMsg(null);
    setConfirming(result);
    confirmTimer.current = setTimeout(() => setConfirming(null), 3000);
  };

  const cancelConfirm = () => {
    if (confirmTimer.current) clearTimeout(confirmTimer.current);
    setConfirming(null);
    setConfirmMsg(null);
  };

  const confirmSubmit = () => {
    if (confirmTimer.current) clearTimeout(confirmTimer.current);
    if (confirming) submit(confirming);
    setConfirming(null);
    setConfirmMsg(null);
  };

  useEffect(() => () => { if (confirmTimer.current) clearTimeout(confirmTimer.current); }, []);

  // Keyboard shortcuts
  const submitRef = useRef<(() => void) | null>(null);
  submitRef.current = () => requestConfirm('solved');

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        submitRef.current?.();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // Output panel drag
  const handleOutputDragStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    outputDragging.current = true;
    const startY = e.clientY;
    const startHeight = outputHeight;

    const onMove = (me: MouseEvent) => {
      if (!outputDragging.current) return;
      const delta = startY - me.clientY;
      setOutputHeight(Math.max(OUTPUT_MIN, Math.min(OUTPUT_MAX, startHeight + delta)));
    };

    const onUp = () => {
      outputDragging.current = false;
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  }, [outputHeight]);

  const handleRun = async () => {
    const thisRunId = ++runIdRef.current;
    const nextRunCount = runCount + 1;
    onTelemetryEvent?.('run_clicked', {
      runIndex: nextRunCount,
      codeLength: code.length,
      elapsedSeconds: elapsed,
      hasPreviousRun: hasRun,
      tutorMessagesUsed: tutorUserCount,
    });
    if (!hasRun) {
      onTelemetryEvent?.('first_run', {
        runIndex: nextRunCount,
        codeLength: code.length,
        elapsedSeconds: elapsed,
        tutorMessagesUsed: tutorUserCount,
      });
    }
    setRunning(true);
    setExecError(null);
    setExecResult(null);
    setOutputExpanded(true);
    setRunCount(c => c + 1);
    setCodeChangedSinceRun(false);
    codeAtLastRun.current = code;
    try {
      const result = await executeCode(code);
      if (runIdRef.current !== thisRunId) return;
      setExecResult(result);
      setHasRun(true);
      setRunTimestamp(Date.now());
    } catch (err) {
      if (runIdRef.current !== thisRunId) return;
      setExecError(err instanceof Error ? err.message : 'Execution failed');
      setHasRun(true);
      setRunTimestamp(Date.now());
    } finally {
      if (runIdRef.current === thisRunId) {
        setRunning(false);
      }
    }
  };

  const copyErrorText = () => {
    const parts: string[] = [];
    if (execResult?.compile_output) parts.push(execResult.compile_output);
    if (execResult?.stderr) parts.push(execResult.stderr);
    if (execError) parts.push(execError);
    if (parts.length > 0) navigator.clipboard.writeText(parts.join('\n'));
  };

  // Effective column widths for narrow mode
  const effectiveCols = isNarrow && !showTutor
    ? [cols[0], cols[1] + cols[2], 0]
    : isNarrow && showTutor
      ? [0, cols[0] + cols[1], cols[2]]
      : [cols[0], cols[1], cols[2]];

  const eloBadge = problem.elo
    ? problem.elo < 1400 ? 'text-success bg-success/10'
    : problem.elo < 1700 ? 'text-accent bg-accent/10'
    : problem.elo < 2000 ? 'text-warning bg-warning/10'
    : 'text-failure bg-failure/10'
    : '';

  return (
    <div className="h-full flex flex-col animate-fade-in">
      {/* ── HEADER ── */}
      <div className="flex items-center justify-between px-5 py-2 border-b border-border bg-bg shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-[10px] font-semibold text-accent tracking-[3px] uppercase shrink-0">RECURSE</span>
          <span className="text-sm text-text-primary truncate">{problem.title}</span>
          <span className="text-sm text-text-muted shrink-0">#{problem.lcNumber}</span>
          {problem.elo && (
            <span className={`text-[10px] font-medium rounded-full px-2 py-0.5 shrink-0 ${eloBadge}`}>
              ~{problem.elo} Elo
            </span>
          )}
        </div>
        <Timer
          durationSeconds={timerDuration}
          onTimeUp={handleTimeUp}
          isRunning={true}
          onTick={handleTick}
        />
      </div>

      {/* ── TOOLBAR ── */}
      <div className="flex items-center gap-3 px-4 py-1.5 border-b border-border bg-bg shrink-0">
        <button
          onClick={handleRun}
          disabled={running}
          className="rounded-md min-w-[90px] h-8 px-3 text-sm font-medium cursor-pointer transition-all duration-150 bg-success text-white hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
        >
          {running ? (
            <span className="animate-pulse">Compiling...</span>
          ) : (
            <>&#9654; Run</>
          )}
        </button>

        <div className="h-5 w-px bg-border" />

        {/* Submit buttons or confirm flow */}
        {confirmMsg && !confirming ? (
          <span className="text-sm text-warning">{confirmMsg}</span>
        ) : confirming ? (
          <>
            <span className="text-sm text-text-secondary">
              {confirmMsg || `${confirming === 'solved' ? 'Solved' : confirming === 'stuck' ? 'Stuck' : 'Skip'} \u2014 sure?`}
            </span>
            <button
              onClick={confirmSubmit}
              className="rounded-md bg-accent text-white font-medium text-xs px-3 py-1.5 cursor-pointer transition-all duration-150 hover:brightness-110"
            >
              Yes
            </button>
            <button
              onClick={cancelConfirm}
              className="rounded-md border border-white/10 text-text-secondary font-medium text-xs px-3 py-1.5 cursor-pointer transition-all duration-150 hover:bg-white/5"
            >
              Cancel
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => requestConfirm('solved')}
              className="rounded-md bg-success text-white font-medium text-xs px-4 py-1.5 cursor-pointer transition-all duration-150 hover:brightness-110"
            >
              Solved
            </button>
            <button
              onClick={() => requestConfirm('stuck')}
              className="rounded-md bg-failure text-white font-medium text-xs px-4 py-1.5 cursor-pointer transition-all duration-150 hover:brightness-110"
            >
              Stuck
            </button>
            <button
              onClick={() => requestConfirm('skipped')}
              className="rounded-md border border-white/10 text-text-secondary font-medium text-xs px-4 py-1.5 cursor-pointer transition-all duration-150 hover:bg-white/5 hover:text-text-primary"
            >
              Skip
            </button>
          </>
        )}

        <div className="flex-1" />

        {/* Tutor toggle (narrow mode or always visible) */}
        {isNarrow && (
          <button
            onClick={() => setShowTutor(!showTutor)}
            className={`rounded-md h-8 px-3 text-xs font-medium cursor-pointer transition-all duration-150 flex items-center gap-1.5 ${
              showTutor ? 'bg-accent text-white' : 'border border-accent/30 text-accent hover:bg-accent/10'
            }`}
          >
            Tutor
            <span className={`text-[10px] rounded-full px-1.5 py-0.5 ${showTutor ? 'bg-white/20' : 'bg-accent/20'}`}>
              {tutorUserCount}/5
            </span>
          </button>
        )}
      </div>

      {/* ── 3-COLUMN MAIN AREA ── */}
      <div className="flex-1 flex flex-col min-h-0">
        <div className="flex-1 flex min-h-0" ref={columnsRef}>
          {/* LEFT: Problem Description */}
          {effectiveCols[0] > 0 && (
            <>
              <div style={{ width: `${effectiveCols[0]}%` }} className="min-w-0 min-h-0 overflow-y-auto px-4 py-3 bg-bg">
                <ProblemDescription problem={problem} maxHeight="" description={description} loading={descLoading} />
              </div>
              {/* Left divider */}
              <div
                onMouseDown={handleColDragStart(0)}
                className="w-[3px] shrink-0 cursor-col-resize bg-white/[0.06] hover:bg-accent transition-colors duration-150"
              />
            </>
          )}

          {/* CENTER: Editor + Scratchpad (tabbed) */}
          <div style={{ width: `${effectiveCols[1]}%` }} className="min-w-0 min-h-0 flex flex-col">
            {/* Tabs */}
            <div className="flex items-center border-b border-border shrink-0">
              <button
                onClick={() => setCenterTab('code')}
                className={`px-4 py-2 text-xs font-medium uppercase tracking-wider cursor-pointer transition-colors duration-150 ${
                  centerTab === 'code'
                    ? 'text-text-primary border-b-2 border-accent'
                    : 'text-text-muted hover:text-text-secondary'
                }`}
              >
                Code
              </button>
              <button
                onClick={() => setCenterTab('scratch')}
                className={`px-4 py-2 text-xs font-medium uppercase tracking-wider cursor-pointer transition-colors duration-150 ${
                  centerTab === 'scratch'
                    ? 'text-text-primary border-b-2 border-accent'
                    : 'text-text-muted hover:text-text-secondary'
                }`}
              >
                Scratchpad
              </button>
            </div>
            <div className="flex-1 min-h-0">
              {centerTab === 'code' ? (
                <CodeEditor value={code} onChange={handleCodeChange} />
              ) : (
                <textarea
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="Work through examples, trace variables, think out loud..."
                  className="w-full h-full p-4 bg-bg text-text-primary text-sm font-mono resize-none focus:outline-none placeholder:text-text-muted"
                />
              )}
            </div>
          </div>

          {/* Right divider */}
          {effectiveCols[2] > 0 && (
            <div
              onMouseDown={handleColDragStart(1)}
              className="w-[3px] shrink-0 cursor-col-resize bg-white/[0.06] hover:bg-accent transition-colors duration-150"
            />
          )}

          {/* RIGHT: AI Tutor */}
          {effectiveCols[2] > 0 && showTutor && (
            <div style={{ width: `${effectiveCols[2]}%` }} className="min-w-0 min-h-0">
              <TutorPanel
                problem={problem}
                currentCode={code}
                messages={tutorMessages}
                onMessagesChange={setTutorMessages}
                onUserMessage={(text) => {
                  onTelemetryEvent?.('hint_requested', {
                    messageLength: text.trim().length,
                    userMessageCount: tutorUserCount + 1,
                    elapsedSeconds: elapsed,
                    codeLength: code.length,
                  });
                }}
              />
            </div>
          )}
        </div>

        {/* ── BOTTOM: Compiler Output ── */}
        <div
          className={`shrink-0 border-t border-border bg-code-bg flex flex-col transition-all duration-200 ${codeChangedSinceRun && !running ? 'opacity-60' : ''}`}
          style={{ height: outputExpanded ? `${outputHeight}px` : `${OUTPUT_COLLAPSED}px` }}
        >
          {/* Drag handle (only when expanded) */}
          {outputExpanded && (
            <div
              onMouseDown={handleOutputDragStart}
              className="h-[3px] shrink-0 cursor-row-resize bg-white/[0.06] hover:bg-accent transition-colors duration-150"
            />
          )}

          {/* Collapsed / header bar */}
          <div
            className="flex items-center justify-between px-4 py-1 shrink-0 cursor-pointer select-none"
            onClick={() => { if (!outputExpanded && hasRun) setOutputExpanded(true); }}
          >
            <div className="flex items-center gap-3">
              <button
                onClick={(e) => { e.stopPropagation(); setOutputExpanded(!outputExpanded); }}
                className="text-[10px] text-text-muted cursor-pointer hover:text-text-secondary transition-colors"
              >
                {outputExpanded ? '\u25BC' : '\u25B6'}
              </button>
              <span className="text-[12px] font-medium text-text-secondary uppercase tracking-wider">
                Output{runCount > 0 && <span className="normal-case"> — Run #{runCount}</span>}
              </span>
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
              {relativeTime && !running && (
                <span className="text-[10px] text-text-muted">ran {relativeTime}</span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {codeChangedSinceRun && !running && (
                <span className="text-[10px] text-warning">Code changed since last run</span>
              )}
              {(execError || execResult?.compile_output || execResult?.stderr) && (
                <button
                  onClick={(e) => { e.stopPropagation(); copyErrorText(); }}
                  className="text-[10px] text-text-muted hover:text-text-secondary cursor-pointer transition-colors duration-150 border border-white/10 rounded px-1.5 py-0.5"
                >
                  Copy error
                </button>
              )}
              {outputExpanded && (
                <button
                  onClick={(e) => { e.stopPropagation(); setOutputExpanded(false); }}
                  className="text-text-muted hover:text-text-secondary text-xs cursor-pointer transition-colors duration-150"
                >
                  &times;
                </button>
              )}
            </div>
          </div>

          {/* Output content (only when expanded) */}
          {outputExpanded && (
            <div className="flex-1 overflow-y-auto p-3 min-h-0">
              {running && (
                <div className="text-xs text-accent animate-pulse font-mono">Compiling and running...</div>
              )}
              {!running && execError && (
                <div className="space-y-2">
                  <div className="text-xs text-failure font-mono whitespace-pre-wrap">{execError}</div>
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
              {!running && execResult && (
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
          )}
        </div>
      </div>
    </div>
  );
}
