import { useState } from 'react';
import type { Problem, PatternType } from '../types';
import PatternSelector from './PatternSelector';
import { useProblemDetail } from '../lib/useProblemDetail';

interface ClassifyPhaseProps {
  problem: Problem;
  onSubmit: (data: {
    userPattern: PatternType;
    userApproach: string;
    expectedTimeComplexity: string;
    expectedSpaceComplexity: string;
  }) => void;
}

const COMPLEXITIES = ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(n³)', 'O(2^n)', 'O(n!)'];

export default function ClassifyPhase({ problem, onSubmit }: ClassifyPhaseProps) {
  const [selectedPattern, setSelectedPattern] = useState<PatternType | null>(null);
  const [approach, setApproach] = useState('');
  const [timeComplexity, setTimeComplexity] = useState('O(n)');
  const [spaceComplexity, setSpaceComplexity] = useState('O(n)');
  const [showFullDescription, setShowFullDescription] = useState(true);

  const { detail, loading: detailLoading } = useProblemDetail(problem.slug);

  const canSubmit = selectedPattern !== null && approach.trim().length > 0;

  const handleSubmit = () => {
    if (!canSubmit || !selectedPattern) return;
    onSubmit({
      userPattern: selectedPattern,
      userApproach: approach,
      expectedTimeComplexity: timeComplexity,
      expectedSpaceComplexity: spaceComplexity,
    });
  };

  return (
    <div className="h-full flex flex-col p-6 overflow-y-auto">
      {/* Problem header */}
      <div className="mb-4">
        <div className="flex items-baseline gap-3 mb-2">
          <h2 className="text-lg font-mono font-bold text-text-primary">
            {problem.title}
          </h2>
          <a
            href={problem.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-mono text-accent hover:underline"
          >
            #{problem.lcNumber} ↗
          </a>
          <span className={`text-xs font-mono px-2 py-0.5 border ${
            problem.difficulty === 'Easy' ? 'text-success border-success' :
            problem.difficulty === 'Medium' ? 'text-warning border-warning' :
            'text-failure border-failure'
          }`}>
            {problem.difficulty}
          </span>
        </div>
      </div>

      {/* Problem description */}
      <div className="mb-6">
        {detailLoading ? (
          <div className="flex items-center gap-2 py-4">
            <div className="w-3 h-3 border border-accent border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-mono text-text-secondary">Loading full problem...</span>
          </div>
        ) : detail ? (
          <div>
            <button
              onClick={() => setShowFullDescription(!showFullDescription)}
              className="text-xs font-mono text-text-secondary hover:text-text-primary mb-2 cursor-pointer"
            >
              {showFullDescription ? '▼ Full Description' : '▶ Full Description'}
            </button>
            {showFullDescription ? (
              <div
                className="lc-content border border-border bg-surface p-4 max-h-80 overflow-y-auto"
                dangerouslySetInnerHTML={{ __html: detail.content }}
              />
            ) : (
              <div>
                <p className="text-sm text-text-secondary mb-2">{problem.description}</p>
                <p className="text-xs font-mono text-text-secondary">
                  Constraints: {problem.constraints}
                </p>
              </div>
            )}
          </div>
        ) : (
          <div>
            <p className="text-sm text-text-secondary mb-2">{problem.description}</p>
            <p className="text-xs font-mono text-text-secondary">
              Constraints: {problem.constraints}
            </p>
          </div>
        )}
      </div>

      {/* Pattern selection */}
      <div className="mb-6">
        <h3 className="text-xs font-mono text-text-secondary mb-2 uppercase tracking-wider">
          Classify the Pattern
        </h3>
        <PatternSelector selected={selectedPattern} onSelect={setSelectedPattern} />
      </div>

      {/* Approach */}
      <div className="mb-6">
        <h3 className="text-xs font-mono text-text-secondary mb-2 uppercase tracking-wider">
          Describe Your Approach (2-3 sentences)
        </h3>
        <textarea
          value={approach}
          onChange={e => setApproach(e.target.value)}
          placeholder="How would you solve this? What data structures? What's the key insight?"
          className="w-full h-24 px-3 py-2 bg-bg border border-border text-text-primary text-sm font-mono resize-none focus:border-accent focus:outline-none"
        />
      </div>

      {/* Complexity */}
      <div className="flex gap-6 mb-6">
        <div>
          <h3 className="text-xs font-mono text-text-secondary mb-2 uppercase tracking-wider">
            Expected Time
          </h3>
          <select
            value={timeComplexity}
            onChange={e => setTimeComplexity(e.target.value)}
            className="px-3 py-2 bg-bg border border-border text-text-primary text-sm font-mono focus:border-accent focus:outline-none cursor-pointer"
          >
            {COMPLEXITIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <h3 className="text-xs font-mono text-text-secondary mb-2 uppercase tracking-wider">
            Expected Space
          </h3>
          <select
            value={spaceComplexity}
            onChange={e => setSpaceComplexity(e.target.value)}
            className="px-3 py-2 bg-bg border border-border text-text-primary text-sm font-mono focus:border-accent focus:outline-none cursor-pointer"
          >
            {COMPLEXITIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {/* Submit */}
      <button
        onClick={handleSubmit}
        disabled={!canSubmit}
        className="self-start px-6 py-2 bg-accent text-black font-mono font-bold text-sm cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed hover:bg-amber-400"
      >
        START SOLVING →
      </button>
    </div>
  );
}
