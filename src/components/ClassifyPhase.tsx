import { useState, useEffect, useRef } from 'react';
import type { Problem, PatternType } from '../types';
import PatternSelector from './PatternSelector';
import ProblemDescription from './ProblemDescription';
import { useDraggable } from '../hooks/useDraggable';

interface ClassifyPhaseProps {
  problem: Problem;
  scratchNotes: string;
  onNotesChange: (notes: string) => void;
  onSubmit: (data: {
    userPattern: PatternType;
    userApproach: string;
    expectedTimeComplexity: string;
    expectedSpaceComplexity: string;
    scratchNotes: string;
  }) => void;
}

const COMPLEXITIES = ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(n³)', 'O(2^n)', 'O(n!)'];

export default function ClassifyPhase({ problem, scratchNotes, onNotesChange, onSubmit }: ClassifyPhaseProps) {
  const [selectedPattern, setSelectedPattern] = useState<PatternType | null>(null);
  const [approach, setApproach] = useState('');
  const [timeComplexity, setTimeComplexity] = useState('O(n)');
  const [spaceComplexity, setSpaceComplexity] = useState('O(n)');
  const canSubmit = selectedPattern !== null && approach.trim().length > 0;
  const submitRef = useRef<(() => void) | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const { percent, handleDragStart, cursor } = useDraggable(containerRef, {
    axis: 'vertical',
    defaultPercent: 50,
    minPercent: 20,
    maxPercent: 80,
  });

  const handleSubmit = () => {
    if (!canSubmit || !selectedPattern) return;
    onSubmit({
      userPattern: selectedPattern,
      userApproach: approach,
      expectedTimeComplexity: timeComplexity,
      expectedSpaceComplexity: spaceComplexity,
      scratchNotes,
    });
  };

  submitRef.current = handleSubmit;

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        submitRef.current?.();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <div className="h-full flex flex-col" ref={containerRef}>
      {/* Top panel: Problem description */}
      <div style={{ height: `${percent}%` }} className="min-h-0 overflow-y-auto p-6">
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
        <ProblemDescription problem={problem} />
      </div>

      {/* Draggable divider */}
      <div
        onMouseDown={handleDragStart}
        className={`h-1 bg-[#262626] hover:bg-accent ${cursor} shrink-0 transition-colors`}
      />

      {/* Bottom panel: Classification form */}
      <div style={{ height: `${100 - percent}%` }} className="min-h-0 overflow-y-auto p-6">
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

        {/* Scratchpad */}
        <div className="mb-6">
          <h3 className="text-xs font-mono text-text-secondary mb-2 uppercase tracking-wider">
            Scratchpad
          </h3>
          <textarea
            value={scratchNotes}
            onChange={e => onNotesChange(e.target.value)}
            placeholder="Work through examples, trace variables, jot down observations..."
            className="w-full h-32 px-3 py-2 bg-bg border border-border text-text-primary text-sm font-mono resize-none focus:border-accent focus:outline-none"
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
    </div>
  );
}
