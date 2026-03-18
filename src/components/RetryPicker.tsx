import { useState } from 'react';
import type { ProblemAttempt } from '../types';

interface RetryPickerProps {
  failures: ProblemAttempt[];
  onSelect: (problemIds: string[]) => void;
  onCancel: () => void;
}

export default function RetryPicker({ failures, onSelect, onCancel }: RetryPickerProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  // Deduplicate: show only the latest attempt per problem
  const latestByProblem = new Map<string, ProblemAttempt>();
  for (const a of failures) {
    const existing = latestByProblem.get(a.problemId);
    if (!existing || a.timeSpent > existing.timeSpent) {
      latestByProblem.set(a.problemId, a);
    }
  }
  const uniqueFailures = Array.from(latestByProblem.values());

  const toggle = (id: string) => {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAll = () => {
    setSelected(new Set(uniqueFailures.map(a => a.problemId)));
  };

  if (uniqueFailures.length === 0) {
    return (
      <div className="h-full flex items-center justify-center animate-fade-in">
        <div className="text-center max-w-sm">
          <h2 className="text-2xl font-bold tracking-tight text-text-primary mb-3" style={{ fontFamily: 'var(--font-display)' }}>No failures to retry</h2>
          <p className="text-sm text-text-secondary leading-relaxed mb-8">
            All past problems were solved cleanly, or you haven't attempted enough yet.
          </p>
          <button
            onClick={onCancel}
            className="rounded-md border border-white/10 text-text-secondary font-medium text-sm px-5 py-2.5 transition-all duration-150 hover:bg-white/5 cursor-pointer"
          >
            Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col p-8 animate-fade-in">
      <div className="max-w-2xl mx-auto w-full flex flex-col flex-1 min-h-0">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold tracking-tight text-text-primary" style={{ fontFamily: 'var(--font-display)' }}>Retry Failures</h2>
          <div className="flex gap-3">
            <button
              onClick={selectAll}
              className="rounded-md border border-white/10 text-text-secondary font-medium text-xs px-3 py-1.5 transition-all duration-150 hover:bg-white/5 cursor-pointer"
            >
              Select all ({uniqueFailures.length})
            </button>
            <button
              onClick={onCancel}
              className="text-text-muted text-sm transition-colors duration-150 hover:text-zinc-200 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>

        <p className="text-sm text-text-secondary mb-5 leading-relaxed">
          Select problems to retry. You'll go through the full Classify → Solve → Debrief → Diagnosis flow again.
        </p>

        <div className="flex-1 overflow-y-auto space-y-1.5 min-h-0">
          {uniqueFailures.map(a => (
            <button
              key={a.problemId}
              onClick={() => toggle(a.problemId)}
              className={`w-full text-left px-5 py-4 rounded-lg cursor-pointer transition-all duration-150 flex items-center gap-4 ${
                selected.has(a.problemId)
                  ? 'bg-accent/5 ring-1 ring-accent/30'
                  : 'hover:bg-elevated'
              }`}
            >
              <div className={`w-4 h-4 rounded border shrink-0 flex items-center justify-center text-xs transition-all duration-150 ${
                selected.has(a.problemId)
                  ? 'border-accent bg-accent text-white'
                  : 'border-white/20'
              }`}>
                {selected.has(a.problemId) && '✓'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-text-primary truncate">{a.title}</div>
                <div className="text-xs text-text-muted mt-1">
                  <span className="font-mono">{a.actualPattern}</span> · {a.result} · {Math.round(a.timeSpent / 60)}m
                </div>
              </div>
              <span className={`text-[11px] font-medium rounded-full px-2.5 py-0.5 shrink-0 ${
                a.failureMode === 'RECOGNITION' ? 'bg-failure/10 text-failure' :
                a.failureMode === 'APPROACH' ? 'bg-warning/10 text-warning' :
                'bg-white/5 text-text-muted'
              }`}>
                {a.failureMode}
              </span>
            </button>
          ))}
        </div>

        <div className="pt-6 flex gap-3">
          <button
            onClick={() => onSelect(Array.from(selected))}
            disabled={selected.size === 0}
            className="rounded-md bg-accent text-white font-medium text-sm px-5 py-2.5 transition-all duration-150 hover:brightness-110 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
          >
            Retry {selected.size > 0 ? `(${selected.size})` : ''}
          </button>
        </div>
      </div>
    </div>
  );
}
