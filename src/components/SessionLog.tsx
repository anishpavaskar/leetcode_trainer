import { useState } from 'react';
import type { ProblemAttempt } from '../types';

interface SessionLogProps {
  attempts: ProblemAttempt[];
}

export default function SessionLog({ attempts }: SessionLogProps) {
  const [collapsed, setCollapsed] = useState(true);

  if (attempts.length === 0) return null;

  return (
    <div className="border-t border-border bg-bg">
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="w-full px-6 py-2.5 flex items-center justify-between text-xs text-text-muted hover:text-text-secondary cursor-pointer transition-colors duration-150"
      >
        <span>Session Log ({attempts.length} problem{attempts.length !== 1 ? 's' : ''})</span>
        <span className="text-[10px]">{collapsed ? '\u25B2' : '\u25BC'}</span>
      </button>
      {!collapsed && (
        <div className="px-6 pb-4 max-h-32 overflow-y-auto space-y-0.5">
          {attempts.map((a, i) => {
            const icon = a.result === 'solved' ? '\u2713' : a.result === 'skipped' ? '\u2192' : '\u2717';
            const color = a.result === 'solved' ? 'text-success' : a.result === 'skipped' ? 'text-text-muted' : 'text-failure';
            const time = Math.round(a.timeSpent / 60);
            return (
              <div key={i} className="flex items-center gap-3 text-xs py-2.5">
                <span className={color}>{icon}</span>
                <span className="text-text-primary">{a.title}</span>
                <span className="text-text-muted">
                  {a.userPattern === a.actualPattern ? '\u2713' : '\u2717'} pattern
                </span>
                <span className="text-text-muted tabular-nums">{time}m</span>
                {a.failureMode && (
                  <span className={`text-[11px] font-medium rounded-full px-2.5 py-1 ${
                    a.failureMode === 'CLEAN' ? 'text-success bg-success/10' : 'text-warning bg-warning/10'
                  }`}>
                    {a.failureMode}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
