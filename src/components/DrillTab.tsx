import { useState, useMemo } from 'react';
import type { Problem } from '../types';
import { selectWeaknessProblems } from '../lib/problemSelector';
import { getAllAttempts } from '../lib/storage';

interface DrillTabProps {
  problems: Problem[];
  onStart: (queue: Problem[], mode: 'normal' | 'drill') => void;
}

export default function DrillTab({ problems, onStart }: DrillTabProps) {
  const history = useMemo(() => getAllAttempts(), []);
  const [count, setCount] = useState(5);

  // Compute weak patterns (< 50% accuracy with 2+ attempts)
  const weakPatterns = useMemo(() => {
    const acc: Record<string, { correct: number; total: number }> = {};
    for (const a of history) {
      if (!acc[a.actualPattern]) acc[a.actualPattern] = { correct: 0, total: 0 };
      acc[a.actualPattern].total++;
      if (a.userPattern === a.actualPattern) acc[a.actualPattern].correct++;
    }
    return Object.entries(acc)
      .filter(([, { correct, total }]) => total >= 2 && correct / total < 0.5)
      .sort((a, b) => (a[1].correct / a[1].total) - (b[1].correct / b[1].total))
      .map(([p, { correct, total }]) => ({ pattern: p, accuracy: Math.round((correct / total) * 100), total }));
  }, [history]);

  const [queue, setQueue] = useState<Problem[]>(() => selectWeaknessProblems(problems, history, count));

  // Regenerate when count changes
  const handleCountChange = (n: number) => {
    setCount(n);
    setQueue(selectWeaknessProblems(problems, history, n));
  };

  const removeProblem = (idx: number) => {
    setQueue(prev => prev.filter((_, i) => i !== idx));
  };

  const handleStart = () => {
    if (queue.length > 0) onStart(queue, 'drill');
  };

  if (history.length < 4) {
    return (
      <div className="h-full flex items-center justify-center animate-fade-in">
        <div className="text-center max-w-md">
          <h2 className="text-xl font-semibold text-text-primary mb-2">Not Enough Data</h2>
          <p className="text-sm text-text-secondary leading-relaxed">
            Complete at least 4 problems so we can identify your weak patterns. Use the Practice or Random tabs to get started.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-lg mx-auto px-4 sm:px-8 py-10 animate-fade-in">
      <h2 className="text-xl font-bold text-text-primary mb-1" style={{ fontFamily: 'var(--font-display)' }}>Drill Weaknesses</h2>
      <p className="text-sm text-text-muted mb-8">
        Auto-selected problems targeting your weakest patterns.
      </p>

      {/* Targeting weak patterns */}
      {weakPatterns.length > 0 && (
        <div className="mb-8">
          <label className="text-[12px] font-medium text-text-secondary uppercase tracking-wider mb-2 block">
            Targeting
          </label>
          <div className="flex flex-wrap gap-2">
            {weakPatterns.map(({ pattern, accuracy }) => (
              <span
                key={pattern}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-failure/10 text-failure text-xs font-medium"
              >
                {pattern}
                <span className="text-failure/60">{accuracy}%</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Count pills */}
      <div className="mb-8">
        <label className="text-[12px] font-medium text-text-secondary uppercase tracking-wider mb-2 block">
          How many problems?
        </label>
        <div className="flex gap-2">
          {[3, 5, 10].map(n => (
            <button
              key={n}
              onClick={() => handleCountChange(n)}
              className={`w-14 h-10 rounded-md text-sm font-medium cursor-pointer transition-all duration-150 ${
                count === n
                  ? 'bg-accent text-white'
                  : 'border border-white/10 text-text-secondary hover:border-white/20'
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      {/* Selected problems — swappable */}
      <div className="mb-8">
        <label className="text-[12px] font-medium text-text-secondary uppercase tracking-wider mb-2 block">
          Problems ({queue.length})
        </label>
        <div className="space-y-1.5">
          {queue.map((p, idx) => (
            <div key={p.id} className="flex items-center justify-between px-4 py-3 rounded-md bg-surface border border-white/5">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-xs text-text-muted tabular-nums shrink-0">#{p.lcNumber}</span>
                <span className="text-sm text-text-primary truncate">{p.title}</span>
                <span className={`text-[10px] font-medium shrink-0 ${
                  p.difficulty === 'Easy' ? 'text-success' : p.difficulty === 'Medium' ? 'text-warning' : 'text-failure'
                }`}>
                  {p.difficulty}
                </span>
                <span className="text-[10px] text-text-muted shrink-0">{p.pattern}</span>
              </div>
              <button
                onClick={() => removeProblem(idx)}
                className="text-text-muted hover:text-failure text-xs cursor-pointer transition-colors shrink-0 ml-2"
              >
                &times;
              </button>
            </div>
          ))}
          {queue.length === 0 && (
            <p className="text-sm text-text-muted py-4 text-center">No problems available for your weak patterns.</p>
          )}
        </div>
      </div>

      {/* Start */}
      <div className="flex justify-end">
        <button
          onClick={handleStart}
          disabled={queue.length === 0}
          className="rounded-md bg-accent text-white font-medium text-sm px-8 py-3 cursor-pointer transition-all duration-150 hover:brightness-110 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          Start Drill ({queue.length} problems)
        </button>
      </div>
    </div>
  );
}
