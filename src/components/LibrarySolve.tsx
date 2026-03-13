import { useState, useCallback, useRef, useEffect } from 'react';
import type { TutorMessage } from '../types';
import type { LibraryProblem } from '../data/libraryProblems';
import CodeEditor from './CodeEditor';
import TutorPanel from './TutorPanel';
import { useDraggable } from '../hooks/useDraggable';
import { executeCode, buildGodboltUrl } from '../lib/judge0';
import type { ExecutionResult } from '../lib/judge0';
import { getStarterCode } from '../lib/starterCode';

interface LibrarySolveProps {
  problem: LibraryProblem;
  onBack: () => void;
}

const MIN_PANEL_WIDTH = 120;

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

export default function LibrarySolve({ problem, onBack }: LibrarySolveProps) {
  const userHasTyped = useRef(false);
  const [starterLoaded, setStarterLoaded] = useState(false);
  const [code, setCode] = useState(() =>
    getStarterCode(
      { id: problem.id, title: problem.title, difficulty: problem.difficulty, tags: problem.tags.join(', ') },
      (upgraded) => {
        // Only replace if user hasn't started typing
        if (!userHasTyped.current) {
          setCode(upgraded);
          setStarterLoaded(true);
        }
      },
    )
  );
  const [notes, setNotes] = useState('');

  // Auto-dismiss starter loaded toast
  useEffect(() => {
    if (starterLoaded) {
      const t = setTimeout(() => setStarterLoaded(false), 2000);
      return () => clearTimeout(t);
    }
  }, [starterLoaded]);
  const [editorPercent, setEditorPercent] = useState(60);
  const [showTutor, setShowTutor] = useState(false);
  const [tutorMessages, setTutorMessages] = useState<TutorMessage[]>([]);
  const editorScratchRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  // Timer state (optional)
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(1800); // 30 min countdown
  const timerRef = useRef<ReturnType<typeof setInterval>>(undefined);

  // Execution state
  const [running, setRunning] = useState(false);
  const [execResult, setExecResult] = useState<ExecutionResult | null>(null);
  const [execError, setExecError] = useState<string | null>(null);
  const [showOutput, setShowOutput] = useState(false);
  const [runCount, setRunCount] = useState(0);
  const runIdRef = useRef(0);
  const [runTimestamp, setRunTimestamp] = useState<number | null>(null);
  const [codeChangedSinceRun, setCodeChangedSinceRun] = useState(false);
  const codeAtLastRun = useRef<string | null>(null);

  const relativeTime = useRelativeTime(runTimestamp);

  // Output panel resizable
  const [outputHeight, setOutputHeight] = useState(200);
  const outputDragging = useRef(false);

  // Problem panel
  const verticalContainerRef = useRef<HTMLDivElement>(null);
  const { percent: problemPercent, handleDragStart: handleProblemDragStart, cursor: problemCursor } = useDraggable(
    verticalContainerRef,
    { axis: 'vertical', defaultPercent: 25, minPercent: 10, maxPercent: 50 },
  );

  // Build a minimal Problem object for TutorPanel
  const tutorProblem = {
    id: `lc-${problem.id}`,
    title: problem.title,
    lcNumber: problem.id,
    url: `https://leetcode.com/problems/${problem.slug}/`,
    slug: problem.slug,
    description: `LeetCode #${problem.id}: ${problem.title}\nDifficulty: ${problem.difficulty}\nTags: ${problem.tags.join(', ')}`,
    constraints: '',
    pattern: 'Hashmap' as const,
    tier: 1 as const,
    difficulty: problem.difficulty,
    optimalComplexity: { time: '', space: '' },
    optimalApproach: '',
    elo: problem.elo,
  };

  // Timer
  useEffect(() => {
    if (timerRunning && timerSeconds > 0) {
      timerRef.current = setInterval(() => {
        setTimerSeconds(s => {
          if (s <= 1) {
            setTimerRunning(false);
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [timerRunning, timerSeconds]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  const handleCodeChange = useCallback((newCode: string) => {
    userHasTyped.current = true;
    setCode(newCode);
    if (codeAtLastRun.current !== null && newCode !== codeAtLastRun.current) {
      setCodeChangedSinceRun(true);
    }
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
      setEditorPercent(Math.min(100 - minPct, Math.max(minPct, pct)));
    };
    const onUp = () => {
      dragging.current = false;
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  }, []);

  const handleOutputDragStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    outputDragging.current = true;
    const startY = e.clientY;
    const startHeight = outputHeight;
    const onMove = (me: MouseEvent) => {
      if (!outputDragging.current) return;
      setOutputHeight(Math.max(80, Math.min(400, startHeight + (startY - me.clientY))));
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
    setRunning(true);
    setExecError(null);
    setExecResult(null);
    setShowOutput(true);
    setRunCount(c => c + 1);
    setCodeChangedSinceRun(false);
    codeAtLastRun.current = code;
    try {
      const result = await executeCode(code);
      if (runIdRef.current !== thisRunId) return;
      setExecResult(result);
      setRunTimestamp(Date.now());
    } catch (err) {
      if (runIdRef.current !== thisRunId) return;
      setExecError(err instanceof Error ? err.message : 'Execution failed');
      setRunTimestamp(Date.now());
    } finally {
      if (runIdRef.current === thisRunId) setRunning(false);
    }
  };

  const copyErrorText = () => {
    const parts: string[] = [];
    if (execResult?.compile_output) parts.push(execResult.compile_output);
    if (execResult?.stderr) parts.push(execResult.stderr);
    if (execError) parts.push(execError);
    if (parts.length > 0) navigator.clipboard.writeText(parts.join('\n'));
  };

  const tutorUserCount = tutorMessages.filter(m => m.role === 'user').length;

  return (
    <div className="h-full flex flex-col animate-fade-in">
      {/* Starter code loaded toast */}
      {starterLoaded && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 bg-accent/10 border border-accent/30 text-accent text-xs px-4 py-1.5 rounded-md z-50 animate-fade-in">
          Loaded starter code
        </div>
      )}
      {/* Top bar */}
      <div className="flex items-center justify-between px-5 py-2.5 border-b border-border bg-bg shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="text-sm text-text-secondary hover:text-text-primary cursor-pointer transition-colors duration-150"
          >
            &larr; Library
          </button>
          <span className="w-px h-4 bg-white/10" />
          <a
            href={`https://leetcode.com/problems/${problem.slug}/`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-text-primary hover:text-accent transition-colors duration-150"
          >
            {problem.title}
            <span className="text-text-muted ml-1">#{problem.id}</span>
          </a>
          <span className={`text-[10px] font-medium rounded-full px-2 py-0.5 ${
            problem.difficulty === 'Easy' ? 'text-success bg-success/10' : problem.difficulty === 'Medium' ? 'text-warning bg-warning/10' : 'text-failure bg-failure/10'
          }`}>
            {problem.difficulty}
          </span>
          {problem.elo > 0 && (
            <span className={`text-[10px] font-medium rounded-full px-2 py-0.5 ${
              problem.elo < 1400 ? 'text-success bg-success/10' : problem.elo < 1700 ? 'text-accent bg-accent/10' : problem.elo < 2000 ? 'text-warning bg-warning/10' : 'text-failure bg-failure/10'
            }`}>
              ~{Math.round(problem.elo)} Elo
            </span>
          )}
        </div>

        {/* Optional timer */}
        <div className="flex items-center gap-3">
          {timerRunning ? (
            <div className="flex items-center gap-2">
              <span className={`text-sm font-mono tabular-nums ${timerSeconds < 300 ? 'text-failure' : timerSeconds < 600 ? 'text-warning' : 'text-text-secondary'}`}>
                {formatTime(timerSeconds)}
              </span>
              <button
                onClick={() => setTimerRunning(false)}
                className="text-[10px] text-text-muted hover:text-text-secondary cursor-pointer transition-colors duration-150"
              >
                pause
              </button>
            </div>
          ) : (
            <button
              onClick={() => { setTimerRunning(true); if (timerSeconds === 0) setTimerSeconds(1800); }}
              className="text-[11px] text-text-muted hover:text-text-secondary cursor-pointer transition-colors duration-150 border border-white/10 rounded px-2 py-1"
            >
              {timerSeconds < 1800 && timerSeconds > 0 ? `Resume ${formatTime(timerSeconds)}` : 'Start Timer'}
            </button>
          )}
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex min-h-0">
        <div className={`flex flex-col min-h-0 ${showTutor ? 'flex-1' : 'w-full'}`} ref={verticalContainerRef}>
          {/* Problem info panel */}
          <div style={{ height: `${problemPercent}%` }} className="min-h-0 overflow-y-auto px-5 py-3 bg-bg">
            <div className="space-y-2">
              <div className="flex flex-wrap gap-1.5 mb-2">
                {problem.tags.map(t => (
                  <span key={t} className="text-[10px] text-text-muted bg-white/[0.04] rounded px-1.5 py-0.5">{t}</span>
                ))}
              </div>
              <p className="text-xs text-text-secondary">
                Open the problem on{' '}
                <a
                  href={`https://leetcode.com/problems/${problem.slug}/`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent hover:underline"
                >
                  LeetCode
                </a>
                {' '}to read the full description, then solve it here.
              </p>
              <p className="text-[11px] text-text-muted">
                Acceptance: {problem.acceptanceRate.toFixed(1)}%
                {problem.elo > 0 && ` \u00B7 ~${Math.round(problem.elo)} Elo`}
              </p>
            </div>
          </div>
          <div
            onMouseDown={handleProblemDragStart}
            className={`h-px bg-border hover:bg-accent ${problemCursor} shrink-0 transition-colors`}
          />

          {/* Toolbar */}
          <div className="flex items-center gap-3 px-4 py-2 border-b border-border bg-bg shrink-0">
            <button
              onClick={handleRun}
              disabled={running}
              className="rounded-md min-w-[100px] h-9 px-4 text-sm font-medium cursor-pointer transition-all duration-150 bg-[#34d399] text-white hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {running ? (
                <span className="animate-pulse">Compiling...</span>
              ) : (
                <><span>&#9654;</span> Run</>
              )}
            </button>
            <button
              onClick={() => setShowTutor(!showTutor)}
              className={`rounded-md min-w-[120px] h-9 px-4 text-sm font-medium cursor-pointer transition-all duration-150 flex items-center justify-center gap-2 ${
                showTutor
                  ? 'bg-accent text-white'
                  : 'border border-accent/30 text-accent hover:bg-accent/10'
              }`}
            >
              Tutor
              <span className={`text-xs rounded-full px-1.5 py-0.5 ${
                showTutor ? 'bg-white/20 text-white' : 'bg-accent/20 text-accent'
              }`}>
                {tutorUserCount}
              </span>
            </button>
          </div>

          {/* Editor + Scratchpad */}
          <div className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 flex min-h-0" ref={editorScratchRef}>
              <div style={{ width: `${editorPercent}%` }} className="min-w-0">
                <CodeEditor value={code} onChange={handleCodeChange} />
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
                  placeholder="Work through examples, trace variables..."
                  className="flex-1 p-4 bg-bg text-text-primary text-sm font-mono resize-none focus:outline-none placeholder:text-text-muted"
                />
              </div>
            </div>

            {/* Output panel */}
            {showOutput && (
              <div
                className={`shrink-0 border-t border-border bg-code-bg flex flex-col transition-opacity duration-200 ${codeChangedSinceRun && !running ? 'opacity-60' : ''}`}
                style={{ height: `${outputHeight}px` }}
              >
                <div
                  onMouseDown={handleOutputDragStart}
                  className="h-px bg-border hover:bg-accent cursor-row-resize shrink-0 transition-colors"
                />
                <div className="flex items-center justify-between px-4 py-1.5 border-b border-white/[0.03] shrink-0">
                  <div className="flex items-center gap-3">
                    <span className="text-[11px] font-medium text-text-muted uppercase tracking-wider">
                      Output{runCount > 0 && <span className="normal-case"> — Run #{runCount}</span>}
                    </span>
                    {execResult && (
                      <span className={`text-[10px] font-medium rounded-full px-2 py-0.5 ${
                        execResult.status.id === 3 ? 'text-success bg-success/10' : 'text-failure bg-failure/10'
                      }`}>
                        {execResult.status.description}
                      </span>
                    )}
                    {execResult?.time && <span className="text-[10px] text-text-muted tabular-nums">{execResult.time}s</span>}
                    {execResult?.memory && <span className="text-[10px] text-text-muted tabular-nums">{Math.round(execResult.memory)}KB</span>}
                    {relativeTime && !running && <span className="text-[10px] text-text-muted">ran {relativeTime}</span>}
                  </div>
                  <div className="flex items-center gap-2">
                    {codeChangedSinceRun && !running && (
                      <span className="text-[10px] text-warning">Code changed since last run</span>
                    )}
                    {(execError || execResult?.compile_output || execResult?.stderr) && (
                      <button onClick={copyErrorText} className="text-[10px] text-text-muted hover:text-text-secondary cursor-pointer transition-colors duration-150 border border-white/10 rounded px-1.5 py-0.5">
                        Copy error
                      </button>
                    )}
                    <button
                      onClick={() => { setShowOutput(false); setExecResult(null); setExecError(null); }}
                      className="text-text-muted hover:text-text-secondary text-xs cursor-pointer transition-colors duration-150"
                    >
                      &times;
                    </button>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto p-3">
                  {running && <div className="text-xs text-accent animate-pulse font-mono">Compiling and running...</div>}
                  {!running && execError && (
                    <div className="space-y-2">
                      <div className="text-xs text-failure font-mono whitespace-pre-wrap">{execError}</div>
                      <a href={buildGodboltUrl(code)} target="_blank" rel="noopener noreferrer" className="text-xs text-accent hover:underline">
                        Run on Compiler Explorer &#8599;
                      </a>
                    </div>
                  )}
                  {!running && execResult && (
                    <div className="space-y-1">
                      {execResult.compile_output && <pre className="text-xs font-mono text-failure whitespace-pre-wrap">{execResult.compile_output}</pre>}
                      {execResult.stderr && <pre className="text-xs font-mono text-failure whitespace-pre-wrap">{execResult.stderr}</pre>}
                      {execResult.stdout && <pre className="text-xs font-mono text-text-primary whitespace-pre-wrap">{execResult.stdout}</pre>}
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

        {/* Tutor panel */}
        {showTutor && (
          <>
            <div className="w-px bg-border shrink-0" />
            <div className="w-[360px] min-w-[320px] shrink-0">
              <TutorPanel
                problem={tutorProblem}
                currentCode={code}
                messages={tutorMessages}
                onMessagesChange={setTutorMessages}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
