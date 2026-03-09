import { useState } from 'react';
import type { ProblemAttempt } from '../types';

interface SessionLogProps {
  attempts: ProblemAttempt[];
}

export default function SessionLog({ attempts }: SessionLogProps) {
  const [collapsed, setCollapsed] = useState(true);

  if (attempts.length === 0) return null;

  return (
    <div className="border-t border-border bg-surface">
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="w-full px-4 py-2 flex items-center justify-between text-xs font-mono text-text-secondary hover:text-text-primary cursor-pointer"
      >
        <span>SESSION LOG ({attempts.length} problem{attempts.length !== 1 ? 's' : ''})</span>
        <span>{collapsed ? '▲' : '▼'}</span>
      </button>
      {!collapsed && (
        <div className="px-4 pb-2 max-h-32 overflow-y-auto">
          {attempts.map((a, i) => {
            const icon = a.result === 'solved' ? '✓' : a.result === 'skipped' ? '→' : '✗';
            const color = a.result === 'solved' ? 'text-success' : a.result === 'skipped' ? 'text-text-secondary' : 'text-failure';
            const time = Math.round(a.timeSpent / 60);
            return (
              <div key={i} className="flex items-center gap-3 text-xs font-mono py-1">
                <span className={color}>{icon}</span>
                <span className="text-text-primary">{a.title}</span>
                <span className="text-text-secondary">
                  {a.userPattern === a.actualPattern ? '✓' : '✗'} pattern
                </span>
                <span className="text-text-secondary">{time}m</span>
                {a.failureMode && (
                  <span className={`px-1 ${a.failureMode === 'CLEAN' ? 'text-success' : 'text-warning'}`}>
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
