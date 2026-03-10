import React, { useState } from 'react';
import type { Problem } from '../types';

interface ProblemDescriptionProps {
  problem: Problem;
  maxHeight?: string;
}

export default function ProblemDescription({ problem, maxHeight = 'max-h-80' }: ProblemDescriptionProps) {
  const [expanded, setExpanded] = useState(true);

  const renderDescription = (text: string) => {
    const lines = text.split('\n');
    const elements: React.ReactElement[] = [];
    let inConstraints = false;
    let constraintLines: string[] = [];

    const flushConstraints = () => {
      if (constraintLines.length > 0) {
        elements.push(
          <div key={`constraints-${elements.length}`} className="mt-4 px-4 py-3 bg-white/[0.02] rounded-lg text-xs font-mono text-text-secondary leading-relaxed">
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
          <div key={i} className="mt-4 mb-1.5 text-[11px] font-medium uppercase tracking-wider text-text-muted">{trimmed}</div>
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
        <div className={`bg-white/[0.02] rounded-lg p-5 ${maxHeight} overflow-y-auto`}>
          {renderDescription(problem.description)}
        </div>
      )}
    </div>
  );
}
