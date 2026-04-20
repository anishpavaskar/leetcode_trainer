import { useCallback, useEffect, useRef, useState } from 'react';
import type { Problem, PatternType } from '../types';
import PatternSelector from './PatternSelector';
import ProblemDescription from './ProblemDescription';
import { useDraggable } from '../hooks/useDraggable';
import { useProblemDescription } from '../hooks/useProblemDescription';
import { prefetchStarterCode } from '../hooks/useProblemStarterCode';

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
  retryInfo?: { date: string; failureMode: string } | null;
}

const COMPLEXITIES = ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(n³)', 'O(2^n)', 'O(n!)'];

export default function ClassifyPhase({ problem, scratchNotes, onNotesChange, onSubmit, retryInfo }: ClassifyPhaseProps) {
  // Fetch description and pre-fetch starter code so they're cached by SolvePhase
  const problemInput = { id: problem.lcNumber, title: problem.title, difficulty: problem.difficulty, topicTags: problem.pattern, description: problem.description };
  const { description, loading: descLoading } = useProblemDescription(problemInput);
  useEffect(() => { prefetchStarterCode(problemInput); }, [problem.lcNumber]); // eslint-disable-line react-hooks/exhaustive-deps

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

  const handleSubmit = useCallback(() => {
    if (!canSubmit || !selectedPattern) return;
    onSubmit({
      userPattern: selectedPattern,
      userApproach: approach,
      expectedTimeComplexity: timeComplexity,
      expectedSpaceComplexity: spaceComplexity,
      scratchNotes,
    });
  }, [approach, canSubmit, onSubmit, scratchNotes, selectedPattern, spaceComplexity, timeComplexity]);

  useEffect(() => {
    submitRef.current = handleSubmit;
  }, [handleSubmit]);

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
    <div className="h-full flex flex-col animate-fade-in" ref={containerRef}>
      {/* Top panel: Problem description */}
      <div style={{ height: `${percent}%` }} className="min-h-0 overflow-y-auto p-8">
        {retryInfo && (
          <div className="mb-4 px-4 py-3 rounded-lg border border-warning/30 bg-warning/5 flex items-center gap-3">
            <span className="text-[11px] font-medium text-warning bg-warning/10 rounded-full px-2.5 py-0.5">RETRY</span>
            <span className="text-sm text-text-secondary">
              Last attempted on {retryInfo.date}. Failure: <span className="text-failure font-medium">{retryInfo.failureMode}</span>
            </span>
          </div>
        )}
        <div className="mb-4">
          <div className="flex items-baseline gap-3 mb-2">
            <h2 className="text-xl font-semibold tracking-tight text-text-primary">
              {problem.title}
            </h2>
            <a
              href={problem.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-accent hover:underline"
            >
              #{problem.lcNumber}
            </a>
            <span className={`text-[11px] font-medium rounded-full px-2.5 py-0.5 ${
              problem.difficulty === 'Easy' ? 'text-success bg-success/10' :
              problem.difficulty === 'Medium' ? 'text-warning bg-warning/10' :
              'text-failure bg-failure/10'
            }`}>
              {problem.difficulty}
            </span>
          </div>
        </div>
        <ProblemDescription problem={problem} description={description} loading={descLoading} />
      </div>

      {/* Draggable divider */}
      <div
        onMouseDown={handleDragStart}
        className={`h-[3px] bg-white/[0.06] hover:bg-accent ${cursor} shrink-0 transition-colors duration-150`}
      />

      {/* Bottom panel: Classification form */}
      <div style={{ height: `${100 - percent}%` }} className="min-h-0 overflow-y-auto p-8">
        {/* Pattern selection */}
        <div className="mb-8">
          <h3 className="text-[12px] font-medium text-text-secondary mb-3 uppercase tracking-wider">
            Classify the Pattern
          </h3>
          <PatternSelector selected={selectedPattern} onSelect={setSelectedPattern} />
        </div>

        {/* Approach */}
        <div className="mb-8">
          <h3 className="text-[12px] font-medium text-text-secondary mb-3 uppercase tracking-wider">
            Describe Your Approach
          </h3>
          <textarea
            value={approach}
            onChange={e => setApproach(e.target.value)}
            placeholder="How would you solve this? What data structures? What's the key insight?"
            className="w-full h-24 px-4 py-3 rounded-lg bg-surface border border-white/10 text-text-primary text-sm resize-none focus:border-accent focus:outline-none transition-colors duration-150 placeholder:text-text-muted"
          />
        </div>

        {/* Scratchpad */}
        <div className="mb-8">
          <h3 className="text-[12px] font-medium text-text-secondary mb-3 uppercase tracking-wider">
            Scratchpad
          </h3>
          <textarea
            value={scratchNotes}
            onChange={e => onNotesChange(e.target.value)}
            placeholder="Work through examples, trace variables, jot down observations..."
            className="w-full h-32 px-4 py-3 rounded-lg bg-surface border border-white/10 text-text-primary text-sm font-mono resize-none focus:border-accent focus:outline-none transition-colors duration-150 placeholder:text-text-muted"
          />
        </div>

        {/* Complexity */}
        <div className="flex gap-6 mb-8">
          <div>
            <h3 className="text-[12px] font-medium text-text-secondary mb-3 uppercase tracking-wider">
              Expected Time
            </h3>
            <select
              value={timeComplexity}
              onChange={e => setTimeComplexity(e.target.value)}
              className="px-3 py-2 rounded-md bg-surface border border-white/10 text-text-primary text-sm font-mono focus:border-accent focus:outline-none cursor-pointer transition-colors duration-150"
            >
              {COMPLEXITIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <h3 className="text-[12px] font-medium text-text-secondary mb-3 uppercase tracking-wider">
              Expected Space
            </h3>
            <select
              value={spaceComplexity}
              onChange={e => setSpaceComplexity(e.target.value)}
              className="px-3 py-2 rounded-md bg-surface border border-white/10 text-text-primary text-sm font-mono focus:border-accent focus:outline-none cursor-pointer transition-colors duration-150"
            >
              {COMPLEXITIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={!canSubmit}
          className="rounded-md bg-accent text-white font-medium text-sm px-8 py-3 cursor-pointer transition-all duration-150 hover:brightness-110 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          Start Solving
        </button>
      </div>
    </div>
  );
}
