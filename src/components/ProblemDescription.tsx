import React, { useState } from 'react';
import type { Problem } from '../types';

interface ProblemDescriptionProps {
  problem: Problem;
  maxHeight?: string;
  /** Override description text (e.g. from useProblemDescription hook). Falls back to problem.description. */
  description?: string;
  loading?: boolean;
}

export default function ProblemDescription({ problem, maxHeight = 'max-h-80', description, loading }: ProblemDescriptionProps) {
  const [expanded, setExpanded] = useState(true);
  const text = description ?? problem.description;

  const renderDescription = (text: string) => {
    const lines = text.split('\n');
    const elements: React.ReactElement[] = [];
    let inConstraints = false;
    let constraintLines: string[] = [];

    const flushConstraints = () => {
      if (constraintLines.length > 0) {
        elements.push(
          <div key={`constraints-${elements.length}`} className="mt-4 px-4 py-3 bg-surface rounded-lg text-xs font-mono text-text-secondary leading-relaxed">
            {constraintLines.map((cl, i) => (
              <div key={i}>{cl}</div>
            ))}
          </div>
        );
        constraintLines = [];
      }
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();

      if (trimmed === 'Constraints:' || trimmed === 'Constraints') {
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

      if (/^Example \d+:?$/.test(trimmed)) {
        elements.push(
          <div key={i} className="mt-4 mb-1.5 text-[11px] font-medium uppercase tracking-wider text-accent">{trimmed}</div>
        );
      } else if (trimmed.startsWith('Input:') || trimmed.startsWith('Output:')) {
        const [label, ...rest] = trimmed.split(':');
        elements.push(
          <div key={i} className="text-sm font-mono text-text-primary pl-3">
            <span className="text-text-muted">{label}:</span>{rest.join(':')}
          </div>
        );
      } else if (trimmed.startsWith('Explanation:')) {
        const [label, ...rest] = trimmed.split(':');
        elements.push(
          <div key={i} className="text-sm text-text-secondary pl-3 mb-1.5">
            <span className="text-text-muted italic">{label}:</span>{rest.join(':')}
          </div>
        );
      } else if (trimmed === '') {
        elements.push(<div key={i} className="h-2.5" />);
      } else {
        elements.push(
          <p key={i} className="text-sm text-text-primary leading-relaxed">{trimmed}</p>
        );
      }
    }

    flushConstraints();
    return elements;
  };

  return (
    <div>
      <button
        onClick={() => setExpanded(!expanded)}
        className="text-[11px] font-medium text-text-muted hover:text-text-secondary mb-3 cursor-pointer transition-colors duration-150"
      >
        {expanded ? '▼ Full Description' : '▶ Full Description'}
      </button>
      {expanded && (
        <div className={`bg-surface rounded-lg p-5 ${maxHeight} overflow-y-auto`}>
          {loading ? (
            <div className="flex items-center gap-2 text-xs text-text-muted animate-pulse">
              <span className="w-3 h-3 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
              Loading description...
            </div>
          ) : text ? (
            renderDescription(text)
          ) : (
            <p className="text-sm text-text-muted">No description available.</p>
          )}
        </div>
      )}
    </div>
  );
}
