import { useState, useCallback } from 'react';
import type { Problem } from '../types';
import CodeEditor from './CodeEditor';
import Timer from './Timer';
import { useProblemDetail } from '../lib/useProblemDetail';

interface SolvePhaseProps {
  problem: Problem;
  onComplete: (data: { code: string; timeSpent: number; result: 'solved' | 'stuck' | 'timed_out' | 'skipped' }) => void;
  timerDuration?: number;
}

const DEFAULT_CODE = `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:

};`;

export default function SolvePhase({ problem, onComplete, timerDuration = 1800 }: SolvePhaseProps) {
  const [code, setCode] = useState(DEFAULT_CODE);
  const [notes, setNotes] = useState('');
  const [elapsed, setElapsed] = useState(0);
  const [showProblem, setShowProblem] = useState(true);

  const { detail } = useProblemDetail(problem.slug);

  const handleTick = useCallback((remaining: number) => {
    setElapsed(timerDuration - remaining);
  }, [timerDuration]);

  const handleTimeUp = useCallback(() => {
    onComplete({ code, timeSpent: timerDuration, result: 'timed_out' });
  }, [code, timerDuration, onComplete]);

  const submit = (result: 'solved' | 'stuck' | 'skipped') => {
    onComplete({ code, timeSpent: elapsed, result });
  };

  return (
    <div className="h-full flex flex-col">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-surface">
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

      {/* Collapsible problem */}
      {showProblem && (
        <div className="px-4 py-3 border-b border-border bg-bg max-h-64 overflow-y-auto">
          {detail ? (
            <div
              className="lc-content text-sm"
              dangerouslySetInnerHTML={{ __html: detail.content }}
            />
          ) : (
            <div className="text-sm">
              <p className="text-text-secondary mb-1">{problem.description}</p>
              <p className="text-xs font-mono text-text-secondary">
                Constraints: {problem.constraints}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Editor + Notes */}
      <div className="flex-1 flex min-h-0">
        <div className="flex-1 min-w-0">
          <CodeEditor value={code} onChange={setCode} />
        </div>
        <div className="w-72 border-l border-border flex flex-col">
          <div className="px-3 py-2 text-xs font-mono text-text-secondary uppercase tracking-wider border-b border-border">
            Scratch Notes
          </div>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Think out loud here..."
            className="flex-1 p-3 bg-bg text-text-primary text-sm font-mono resize-none focus:outline-none"
          />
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
