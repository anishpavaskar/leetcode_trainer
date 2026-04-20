import { useCallback, useEffect, useRef, useState } from 'react';
import type { MouseEvent as ReactMouseEvent, ReactNode, RefObject } from 'react';
import type { Problem, TutorMessage } from '../types';
import { buildGodboltUrl } from '../lib/judge0';
import type { ExecutionResult } from '../lib/judge0';
import CodeEditor from './CodeEditor';
import TutorPanel from './TutorPanel';

const MIN_COL_PX = 180;
const OUTPUT_COLLAPSED = 32;

interface SolveWorkspaceProps {
  headerLeft: ReactNode;
  headerRight?: ReactNode;
  toolbarContent?: ReactNode;
  starterLoadingToast?: ReactNode;
  runButtonClassName?: string;
  tutorToggleBadge?: ReactNode;
  leftPane: ReactNode;
  tutorProblem: Problem;
  code: string;
  onCodeChange: (code: string) => void;
  notes: string;
  onNotesChange: (notes: string) => void;
  tutorMessages: TutorMessage[];
  onTutorMessagesChange: (messages: TutorMessage[]) => void;
  onTutorUserMessage?: (text: string) => void;
  running: boolean;
  onRun: () => void;
  hasRun: boolean;
  execResult: ExecutionResult | null;
  execError: string | null;
  outputExpanded: boolean;
  onOutputExpandedChange: (expanded: boolean) => void;
  outputHeight: number;
  onOutputResizeStart: (event: ReactMouseEvent) => void;
  runCount: number;
  runTimestamp: number | null;
  codeChangedSinceRun: boolean;
  onCopyError: () => void;
}

function useRelativeTime(timestamp: number | null) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (timestamp === null) return;
    const id = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(id);
  }, [timestamp]);

  if (timestamp === null) return null;
  const seconds = Math.max(0, Math.floor((now - timestamp) / 1000));
  if (seconds < 5) return 'just now';
  if (seconds < 60) return `${seconds}s ago`;
  return `${Math.floor(seconds / 60)}m ago`;
}

function useColumnResize(
  containerRef: RefObject<HTMLElement | null>,
  defaults: [number, number, number],
) {
  const [cols, setCols] = useState(defaults);
  const dragging = useRef<number | null>(null);

  const handleDragStart = useCallback((dividerIndex: number) => (e: ReactMouseEvent) => {
    e.preventDefault();
    dragging.current = dividerIndex;

    const onMove = (me: MouseEvent) => {
      if (dragging.current === null || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = me.clientX - rect.left;
      const totalWidth = rect.width;
      const minPercent = (MIN_COL_PX / totalWidth) * 100;

      setCols(prev => {
        const next = [...prev];

        if (dragging.current === 0) {
          let newLeft = (x / totalWidth) * 100;
          newLeft = Math.max(minPercent, Math.min(newLeft, 100 - prev[2] - minPercent));
          next[0] = newLeft;
          next[1] = 100 - newLeft - prev[2];
        } else {
          const rightStart = (x / totalWidth) * 100;
          let newRight = 100 - rightStart;
          newRight = Math.max(minPercent, Math.min(newRight, 100 - prev[0] - minPercent));
          next[2] = newRight;
          next[1] = 100 - prev[0] - newRight;
        }

        if (next[1] < minPercent) return prev;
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

export default function SolveWorkspace({
  headerLeft,
  headerRight,
  toolbarContent,
  starterLoadingToast,
  runButtonClassName = 'bg-success text-white hover:brightness-110',
  tutorToggleBadge,
  leftPane,
  tutorProblem,
  code,
  onCodeChange,
  notes,
  onNotesChange,
  tutorMessages,
  onTutorMessagesChange,
  onTutorUserMessage,
  running,
  onRun,
  hasRun,
  execResult,
  execError,
  outputExpanded,
  onOutputExpandedChange,
  outputHeight,
  onOutputResizeStart,
  runCount,
  runTimestamp,
  codeChangedSinceRun,
  onCopyError,
}: SolveWorkspaceProps) {
  const [centerTab, setCenterTab] = useState<'code' | 'scratch'>('code');
  const [showTutor, setShowTutor] = useState(true);
  const [isNarrow, setIsNarrow] = useState(false);

  const columnsRef = useRef<HTMLDivElement>(null);
  const { cols, handleDragStart } = useColumnResize(columnsRef, [25, 45, 30]);
  const relativeTime = useRelativeTime(runTimestamp);
  const tutorUserCount = tutorMessages.filter(message => message.role === 'user').length;
  const tutorBadge = tutorToggleBadge ?? tutorUserCount;

  useEffect(() => {
    const checkViewport = () => setIsNarrow(window.innerWidth < 1200);
    checkViewport();
    window.addEventListener('resize', checkViewport);
    return () => window.removeEventListener('resize', checkViewport);
  }, []);

  const effectiveCols = isNarrow && !showTutor
    ? [cols[0], cols[1] + cols[2], 0]
    : isNarrow && showTutor
      ? [0, cols[0] + cols[1], cols[2]]
      : [cols[0], cols[1], cols[2]];

  const toggleOutput = useCallback(() => {
    if (!outputExpanded && !hasRun) return;
    onOutputExpandedChange(!outputExpanded);
  }, [hasRun, onOutputExpandedChange, outputExpanded]);

  return (
    <div className="h-full flex flex-col animate-fade-in">
      {starterLoadingToast}

      <div className="flex items-center justify-between px-5 py-2 border-b border-border bg-bg shrink-0">
        <div className="flex items-center gap-3 min-w-0">{headerLeft}</div>
        {headerRight}
      </div>

      <div className="flex items-center gap-3 px-4 py-1.5 border-b border-border bg-bg shrink-0">
        <button
          onClick={onRun}
          disabled={running}
          className={`rounded-md min-w-[90px] h-8 px-3 text-sm font-medium cursor-pointer transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 ${runButtonClassName}`}
        >
          {running ? (
            <span className="animate-pulse">Compiling...</span>
          ) : (
            <>&#9654; Run</>
          )}
        </button>

        {toolbarContent}

        <div className="flex-1" />

        {isNarrow && (
          <button
            onClick={() => setShowTutor(!showTutor)}
            className={`rounded-md h-8 px-3 text-xs font-medium cursor-pointer transition-all duration-150 flex items-center gap-1.5 ${
              showTutor ? 'bg-accent text-white' : 'border border-accent/30 text-accent hover:bg-accent/10'
            }`}
          >
            Tutor
            <span className={`text-[10px] rounded-full px-1.5 py-0.5 ${showTutor ? 'bg-white/20' : 'bg-accent/20'}`}>
              {tutorBadge}
            </span>
          </button>
        )}
      </div>

      <div className="flex-1 flex flex-col min-h-0">
        <div className="flex-1 flex min-h-0" ref={columnsRef}>
          {effectiveCols[0] > 0 && (
            <>
              <div style={{ width: `${effectiveCols[0]}%` }} className="min-w-0 min-h-0 overflow-y-auto px-4 py-3 bg-bg">
                {leftPane}
              </div>
              <div
                onMouseDown={handleDragStart(0)}
                className="w-[3px] shrink-0 cursor-col-resize bg-white/[0.06] hover:bg-accent transition-colors duration-150"
              />
            </>
          )}

          <div style={{ width: `${effectiveCols[1]}%` }} className="min-w-0 min-h-0 flex flex-col">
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
                <CodeEditor value={code} onChange={onCodeChange} />
              ) : (
                <textarea
                  value={notes}
                  onChange={event => onNotesChange(event.target.value)}
                  placeholder="Work through examples, trace variables, think out loud..."
                  className="w-full h-full p-4 bg-bg text-text-primary text-sm font-mono resize-none focus:outline-none placeholder:text-text-muted"
                />
              )}
            </div>
          </div>

          {effectiveCols[2] > 0 && (
            <div
              onMouseDown={handleDragStart(1)}
              className="w-[3px] shrink-0 cursor-col-resize bg-white/[0.06] hover:bg-accent transition-colors duration-150"
            />
          )}

          {effectiveCols[2] > 0 && showTutor && (
            <div style={{ width: `${effectiveCols[2]}%` }} className="min-w-0 min-h-0">
              <TutorPanel
                problem={tutorProblem}
                currentCode={code}
                messages={tutorMessages}
                onMessagesChange={onTutorMessagesChange}
                onUserMessage={onTutorUserMessage}
              />
            </div>
          )}
        </div>

        <div
          className={`shrink-0 border-t border-border bg-code-bg flex flex-col transition-all duration-200 ${codeChangedSinceRun && !running ? 'opacity-60' : ''}`}
          style={{ height: outputExpanded ? `${outputHeight}px` : `${OUTPUT_COLLAPSED}px` }}
        >
          {outputExpanded && (
            <div
              onMouseDown={onOutputResizeStart}
              className="h-[3px] shrink-0 cursor-row-resize bg-white/[0.06] hover:bg-accent transition-colors duration-150"
            />
          )}

          <div
            className="flex items-center justify-between px-4 py-1 shrink-0 cursor-pointer select-none"
            onClick={toggleOutput}
          >
            <div className="flex items-center gap-3">
              <button
                onClick={event => {
                  event.stopPropagation();
                  toggleOutput();
                }}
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
                  onClick={event => {
                    event.stopPropagation();
                    onCopyError();
                  }}
                  className="text-[10px] text-text-muted hover:text-text-secondary cursor-pointer transition-colors duration-150 border border-white/10 rounded px-1.5 py-0.5"
                >
                  Copy error
                </button>
              )}
              {outputExpanded && (
                <button
                  onClick={event => {
                    event.stopPropagation();
                    onOutputExpandedChange(false);
                  }}
                  className="text-text-muted hover:text-text-secondary text-xs cursor-pointer transition-colors duration-150"
                >
                  &times;
                </button>
              )}
            </div>
          </div>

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
