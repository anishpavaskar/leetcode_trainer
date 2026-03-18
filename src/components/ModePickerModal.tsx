import { useEffect } from 'react';
import type { LibraryProblem } from '../data/libraryProblems';

interface ModePickerModalProps {
  problem: LibraryProblem;
  onStudy: () => void;
  onPractice: () => void;
  onClose: () => void;
}

export default function ModePickerModal({ problem, onStudy, onPractice, onClose }: ModePickerModalProps) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Enter') onStudy(); // Enter = default action (Study)
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose, onStudy]);

  const eloLabel = problem.elo ? `~${Math.round(problem.elo)} Elo` : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-sm rounded-xl border border-white/10 bg-surface p-7 animate-modal" style={{ boxShadow: 'var(--shadow-modal)' }} onClick={e => e.stopPropagation()}>
        {/* Problem info */}
        <div className="mb-6">
          <div className="flex items-baseline gap-2 mb-1">
            <span className="text-xs text-text-muted tabular-nums">#{problem.id}</span>
            <h3 className="text-sm font-semibold text-text-primary leading-snug">{problem.title}</h3>
          </div>
          <div className="flex items-center gap-2">
            <span className={`text-[11px] font-medium ${
              problem.difficulty === 'Easy' ? 'text-success' : problem.difficulty === 'Medium' ? 'text-warning' : 'text-failure'
            }`}>
              {problem.difficulty}
            </span>
            {eloLabel && <span className="text-[11px] text-text-muted tabular-nums">{eloLabel}</span>}
          </div>
        </div>

        {/* Mode buttons */}
        <div className="flex gap-3 mb-5">
          <button
            onClick={onStudy}
            className="flex-1 rounded-lg bg-accent text-white py-4 cursor-pointer transition-all duration-150 hover:brightness-110"
          >
            <div className="text-sm font-semibold mb-0.5">Study</div>
            <div className="text-[10px] opacity-70 leading-tight">Classify, solve, diagnose</div>
          </button>
          <button
            onClick={onPractice}
            className="flex-1 rounded-lg border border-white/10 text-text-secondary py-4 cursor-pointer transition-all duration-150 hover:bg-white/5 hover:text-text-primary"
          >
            <div className="text-sm font-semibold mb-0.5">Practice</div>
            <div className="text-[10px] opacity-50 leading-tight">Just code, no tracking</div>
          </button>
        </div>

        <p className="text-[10px] text-text-muted text-center">
          Press Enter for Study &middot; Esc to cancel
        </p>
      </div>
    </div>
  );
}
