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
          <div key={`constraints-${elements.length}`} className="mt-3 px-3 py-2 bg-surface border border-border rounded text-xs font-mono text-text-secondary">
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
          <div key={i} className="mt-3 mb-1 text-xs font-mono font-bold text-warning">{trimmed}</div>
        );
      } else if (trimmed.startsWith('Input:') || trimmed.startsWith('Output:')) {
        const [label, ...rest] = trimmed.split(':');
        elements.push(
          <div key={i} className="text-xs font-mono text-text-primary pl-2">
            <span className="text-warning">{label}:</span>{rest.join(':')}
          </div>
        );
      } else if (trimmed.startsWith('Explanation:')) {
        const [label, ...rest] = trimmed.split(':');
        elements.push(
          <div key={i} className="text-xs font-mono text-text-secondary pl-2 mb-1">
            <span className="text-text-secondary italic">{label}:</span>{rest.join(':')}
          </div>
        );
      } else if (trimmed === '') {
        elements.push(<div key={i} className="h-2" />);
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
        className="text-xs font-mono text-text-secondary hover:text-text-primary mb-2 cursor-pointer"
      >
        {expanded ? '▼ Full Description' : '▶ Full Description'}
      </button>
      {expanded && (
        <div className={`border border-border bg-surface p-4 ${maxHeight} overflow-y-auto`}>
          {renderDescription(problem.description)}
        </div>
      )}
    </div>
  );
}
