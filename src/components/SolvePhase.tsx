import { useState, useCallback, useRef, useEffect } from 'react';
import type { Problem } from '../types';
import CodeEditor from './CodeEditor';
import Timer from './Timer';
import ProblemDescription from './ProblemDescription';
import { useDraggable } from '../hooks/useDraggable';

interface SolvePhaseProps {
  problem: Problem;
  onComplete: (data: { code: string; timeSpent: number; result: 'solved' | 'stuck' | 'timed_out' | 'skipped'; scratchNotes: string }) => void;
  timerDuration?: number;
  initialNotes?: string;
}

const DEFAULT_CODE = `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:

};`;

const MIN_PANEL_WIDTH = 120;

export default function SolvePhase({ problem, onComplete, timerDuration = 1800, initialNotes = '' }: SolvePhaseProps) {
  const [code, setCode] = useState(DEFAULT_CODE);
  const [notes, setNotes] = useState(initialNotes);
  const [elapsed, setElapsed] = useState(0);
  const [showProblem, setShowProblem] = useState(true);
  const [editorPercent, setEditorPercent] = useState(60);
  const editorScratchRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  // Vertical divider: problem panel vs editor+scratchpad area
  const verticalContainerRef = useRef<HTMLDivElement>(null);
  const { percent: problemPercent, handleDragStart: handleProblemDragStart, cursor: problemCursor } = useDraggable(
    verticalContainerRef,
    { axis: 'vertical', defaultPercent: 30, minPercent: 15, maxPercent: 60 },
  );

  const handleTick = useCallback((remaining: number) => {
    setElapsed(timerDuration - remaining);
  }, [timerDuration]);

  const handleTimeUp = useCallback(() => {
    onComplete({ code, timeSpent: timerDuration, result: 'timed_out', scratchNotes: notes });
  }, [code, notes, timerDuration, onComplete]);

  const submit = (result: 'solved' | 'stuck' | 'skipped') => {
    onComplete({ code, timeSpent: elapsed, result, scratchNotes: notes });
  };

  const submitRef = useRef<(() => void) | null>(null);
  submitRef.current = () => submit('solved');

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

  // Horizontal drag for editor/scratchpad split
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

  return (
    <div className="h-full flex flex-col">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-surface">
        <button
          onClick={() => setShowProblem(!showProblem)}
          className="text-xs font-mono text-text-secondary hover:text-text-primary cursor-pointer"
        >
          {showProblem ? '▼' : '▶'} {problem.title} #{problem.lcNumber}
        </button>
        <Timer
          durationSeconds={timerDuration}
          onTimeUp={handleTimeUp}
          isRunning={true}
          onTick={handleTick}
        />
      </div>

      {/* Main content area with vertical split */}
      <div className="flex-1 flex flex-col min-h-0" ref={verticalContainerRef}>
        {/* Problem panel */}
        {showProblem && (
          <>
            <div style={{ height: `${problemPercent}%` }} className="min-h-0 overflow-y-auto px-4 py-3 bg-bg">
              <ProblemDescription problem={problem} maxHeight="" />
            </div>
            {/* Vertical divider (row-resize) */}
            <div
              onMouseDown={handleProblemDragStart}
              className={`h-1 bg-[#262626] hover:bg-accent ${problemCursor} shrink-0 transition-colors`}
            />
          </>
        )}

        {/* Editor + Scratchpad with horizontal divider */}
        <div className="flex-1 flex min-h-0" ref={editorScratchRef}>
          <div style={{ width: `${editorPercent}%` }} className="min-w-0">
            <CodeEditor value={code} onChange={setCode} />
          </div>
          {/* Horizontal divider (col-resize) */}
          <div
            onMouseDown={handleEditorDragStart}
            className="w-1 bg-[#262626] hover:bg-accent cursor-col-resize shrink-0 transition-colors"
          />
          <div style={{ width: `${100 - editorPercent}%` }} className="min-w-0 flex flex-col">
            <div className="px-3 py-2 text-xs font-mono text-text-secondary uppercase tracking-wider border-b border-border">
              Scratchpad
            </div>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Work through examples, trace variables, think out loud..."
              className="flex-1 p-3 bg-bg text-text-primary text-sm font-mono resize-none focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Action bar */}
      <div className="flex items-center gap-3 px-4 py-3 border-t border-border bg-surface">
        <button
          onClick={() => submit('solved')}
          className="px-4 py-2 bg-success text-black font-mono font-bold text-sm cursor-pointer hover:bg-green-400"
        >
          I SOLVED IT ✓
        </button>
        <button
          onClick={() => submit('stuck')}
          className="px-4 py-2 bg-failure text-white font-mono font-bold text-sm cursor-pointer hover:bg-red-400"
        >
          I'M STUCK ✗
        </button>
        <button
          onClick={() => submit('skipped')}
          className="px-4 py-2 border border-border text-text-secondary font-mono text-sm cursor-pointer hover:text-text-primary hover:border-text-secondary"
        >
          SKIP →
        </button>
      </div>
    </div>
  );
}
