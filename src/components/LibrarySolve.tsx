import { useState, useCallback, useRef, useEffect } from 'react';
import React from 'react';
import type { TutorMessage } from '../types';
import type { LibraryProblem } from '../data/libraryProblems';
import CodeEditor from './CodeEditor';
import TutorPanel from './TutorPanel';
import { executeCode, buildGodboltUrl } from '../lib/judge0';
import type { ExecutionResult } from '../lib/judge0';
import { getStarterCode } from '../lib/starterCode';
import { getProblemDescription } from '../lib/problemDescription';

interface LibrarySolveProps {
  problem: LibraryProblem;
  onBack: () => void;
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
  defaults: [number, number, number],
) {
  const [cols, setCols] = useState(defaults);
  const dragging = useRef<number | null>(null);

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
          let newLeft = (x / totalW) * 100;
          newLeft = Math.max(minPct, Math.min(newLeft, 100 - prev[2] - minPct));
          next[0] = newLeft;
          next[1] = 100 - newLeft - prev[2];
        } else {
          let rightStart = (x / totalW) * 100;
          let newRight = 100 - rightStart;
          newRight = Math.max(minPct, Math.min(newRight, 100 - prev[0] - minPct));
          next[2] = newRight;
          next[1] = 100 - prev[0] - newRight;
        }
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

export default function LibrarySolve({ problem, onBack }: LibrarySolveProps) {
  const userHasTyped = useRef(false);
  const [starterLoaded, setStarterLoaded] = useState(false);
  const [code, setCode] = useState(() =>
    getStarterCode(
      { id: problem.id, title: problem.title, difficulty: problem.difficulty, tags: problem.tags.join(', ') },
      (upgraded) => {
        if (!userHasTyped.current) {
          setCode(upgraded);
          setStarterLoaded(true);
        }
      },
    )
  );
  // Problem description (fetched from API for non-curated problems)
  const [description, setDescription] = useState<string | null>(() =>
    getProblemDescription(
      { id: problem.id, title: problem.title, difficulty: problem.difficulty, tags: problem.tags.join(', ') },
      (desc) => setDescription(desc),
    )
  );
  const [descLoading] = useState(() => description === null);

  const [notes, setNotes] = useState('');
  const [centerTab, setCenterTab] = useState<'code' | 'scratch'>('code');
  const [tutorMessages, setTutorMessages] = useState<TutorMessage[]>([]);
  const [showTutor, setShowTutor] = useState(true);
  const [isNarrow, setIsNarrow] = useState(false);

  // Auto-dismiss starter loaded toast
  useEffect(() => {
    if (starterLoaded) {
      const t = setTimeout(() => setStarterLoaded(false), 2000);
      return () => clearTimeout(t);
    }
  }, [starterLoaded]);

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
    userHasTyped.current = true;
    setCode(newCode);
    if (codeAtLastRun.current !== null && newCode !== codeAtLastRun.current) {
      setCodeChangedSinceRun(true);
    }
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

  // Suppress unused var warning — hasRun is used for future gating
  void hasRun;

  return (
    <div className="h-full flex flex-col animate-fade-in">
      {/* Starter code loaded toast */}
      {starterLoaded && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 bg-accent/10 border border-accent/30 text-accent text-xs px-4 py-1.5 rounded-md z-50 animate-fade-in">
          Loaded starter code
        </div>
      )}

      {/* ── HEADER ── */}
      <div className="flex items-center justify-between px-5 py-2 border-b border-border bg-bg shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onBack}
            className="text-sm text-text-secondary hover:text-text-primary cursor-pointer transition-colors duration-150 shrink-0"
          >
            &larr; Library
          </button>
          <span className="w-px h-4 bg-white/10 shrink-0" />
          <a
            href={`https://leetcode.com/problems/${problem.slug}/`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-text-primary hover:text-accent transition-colors duration-150 truncate"
          >
            {problem.title}
          </a>
          <span className="text-sm text-text-muted shrink-0">#{problem.id}</span>
          {problem.elo > 0 && (
            <span className={`text-[10px] font-medium rounded-full px-2 py-0.5 shrink-0 ${eloBadge}`}>
              ~{Math.round(problem.elo)} Elo
            </span>
          )}
        </div>
      </div>

      {/* ── TOOLBAR ── */}
      <div className="flex items-center gap-3 px-4 py-1.5 border-b border-border bg-bg shrink-0">
        <button
          onClick={handleRun}
          disabled={running}
          className="rounded-md min-w-[90px] h-8 px-3 text-sm font-medium cursor-pointer transition-all duration-150 bg-[#34d399] text-white hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
        >
          {running ? (
            <span className="animate-pulse">Compiling...</span>
          ) : (
            <>&#9654; Run</>
          )}
        </button>

        <div className="flex-1" />

        {/* Tutor toggle (narrow mode) */}
        {isNarrow && (
          <button
            onClick={() => setShowTutor(!showTutor)}
            className={`rounded-md h-8 px-3 text-xs font-medium cursor-pointer transition-all duration-150 flex items-center gap-1.5 ${
              showTutor ? 'bg-accent text-white' : 'border border-accent/30 text-accent hover:bg-accent/10'
            }`}
          >
            Tutor
            <span className={`text-[10px] rounded-full px-1.5 py-0.5 ${showTutor ? 'bg-white/20' : 'bg-accent/20'}`}>
              {tutorUserCount}
            </span>
          </button>
        )}
      </div>

      {/* ── 3-COLUMN MAIN AREA ── */}
      <div className="flex-1 flex flex-col min-h-0">
        <div className="flex-1 flex min-h-0" ref={columnsRef}>
          {/* LEFT: Problem Info */}
          {effectiveCols[0] > 0 && (
            <>
              <div style={{ width: `${effectiveCols[0]}%` }} className="min-w-0 min-h-0 overflow-y-auto px-4 py-3 bg-bg">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-medium rounded-full px-2 py-0.5 ${
                      problem.difficulty === 'Easy' ? 'text-success bg-success/10' : problem.difficulty === 'Medium' ? 'text-warning bg-warning/10' : 'text-failure bg-failure/10'
                    }`}>
                      {problem.difficulty}
                    </span>
                    <span className="text-[11px] text-text-muted tabular-nums">
                      Acceptance: {problem.acceptanceRate.toFixed(1)}%
                    </span>
                    {problem.elo > 0 && (
                      <span className="text-[11px] text-text-muted tabular-nums">
                        ~{Math.round(problem.elo)} Elo
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {problem.tags.map(t => (
                      <span key={t} className="text-[10px] text-text-muted bg-white/[0.04] rounded px-1.5 py-0.5">{t}</span>
                    ))}
                  </div>

                  {/* Problem description */}
                  {description ? (
                    <div className="bg-surface rounded-lg p-4">
                      <DescriptionRenderer text={description} />
                    </div>
                  ) : descLoading ? (
                    <div className="bg-surface rounded-lg p-4">
                      <div className="flex items-center gap-2 text-xs text-text-muted animate-pulse">
                        <span className="w-3 h-3 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
                        Loading description...
                      </div>
                    </div>
                  ) : null}

                  {/* LeetCode link — always show as secondary action */}
                  <p className="text-xs text-text-muted">
                    <a
                      href={`https://leetcode.com/problems/${problem.slug}/`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-accent hover:underline"
                    >
                      View on LeetCode &#8599;
                    </a>
                  </p>
                </div>
              </div>
              {/* Left divider */}
              <div
                onMouseDown={handleColDragStart(0)}
                className="w-1 shrink-0 cursor-col-resize bg-transparent hover:bg-accent transition-colors duration-150"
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
              className="w-1 shrink-0 cursor-col-resize bg-transparent hover:bg-accent transition-colors duration-150"
            />
          )}

          {/* RIGHT: AI Tutor */}
          {effectiveCols[2] > 0 && showTutor && (
            <div style={{ width: `${effectiveCols[2]}%` }} className="min-w-0 min-h-0">
              <TutorPanel
                problem={tutorProblem}
                currentCode={code}
                messages={tutorMessages}
                onMessagesChange={setTutorMessages}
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
              className="h-1 shrink-0 cursor-row-resize bg-transparent hover:bg-accent transition-colors duration-150"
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

/** Renders a LeetCode-style problem description with styled examples and constraints */
function DescriptionRenderer({ text }: { text: string }) {
  const lines = text.split('\n');
  const elements: React.ReactElement[] = [];
  let inConstraints = false;
  let constraintLines: string[] = [];

  const flushConstraints = () => {
    if (constraintLines.length > 0) {
      elements.push(
        <div key={`c-${elements.length}`} className="mt-3 px-3 py-2.5 bg-white/[0.02] rounded-md text-xs font-mono text-text-secondary leading-relaxed">
          {constraintLines.map((cl, i) => (
            <div key={i}>{cl}</div>
          ))}
        </div>
      );
      constraintLines = [];
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();

    if (/^Constraints:?$/i.test(trimmed)) {
      inConstraints = true;
      constraintLines.push(trimmed);
      continue;
    }

    if (inConstraints) {
      if (trimmed.startsWith('-') || trimmed === '') {
        constraintLines.push(trimmed);
        continue;
      } else {
        inConstraints = false;
        flushConstraints();
      }
    }

    if (/^Example \d+:?$/i.test(trimmed)) {
      elements.push(
        <div key={i} className="mt-3 mb-1 text-[11px] font-medium uppercase tracking-wider text-accent">{trimmed}</div>
      );
    } else if (/^Input:/i.test(trimmed)) {
      const rest = trimmed.slice(6);
      elements.push(
        <div key={i} className="text-xs font-mono text-text-primary pl-3">
          <span className="text-text-muted">Input:</span>{rest}
        </div>
      );
    } else if (/^Output:/i.test(trimmed)) {
      const rest = trimmed.slice(7);
      elements.push(
        <div key={i} className="text-xs font-mono text-text-primary pl-3">
          <span className="text-text-muted">Output:</span>{rest}
        </div>
      );
    } else if (/^Explanation:/i.test(trimmed)) {
      const rest = trimmed.slice(12);
      elements.push(
        <div key={i} className="text-xs text-text-secondary pl-3 mb-1">
          <span className="text-text-muted italic">Explanation:</span>{rest}
        </div>
      );
    } else if (trimmed === '') {
      elements.push(<div key={i} className="h-2" />);
    } else {
      elements.push(
        <p key={i} className="text-xs text-text-primary leading-relaxed">{trimmed}</p>
      );
    }
  }

  flushConstraints();
  return <>{elements}</>;
}
