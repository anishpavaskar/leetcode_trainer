import { useState, useMemo } from 'react';
import type { Problem, PatternType } from '../types';
import { getSessions } from '../lib/storage';
import type { EloRatingSystem } from '../lib/elo';

const DIFFICULTIES = ['Easy', 'Medium', 'Hard'] as const;

const PATTERNS: PatternType[] = [
  'Two Pointers', 'Sliding Window', 'Binary Search', 'BFS', 'DFS',
  'Topological Sort', 'Dynamic Programming', 'Greedy', 'Hashmap',
  'Heap', 'Monotonic Stack', 'Trie', 'Union Find', 'Backtracking',
  'Interval', 'Prefix Sum', 'Bit Manipulation',
];

interface RandomTabProps {
  problems: Problem[];
  eloSystem: EloRatingSystem;
  onStart: (queue: Problem[], mode: 'normal' | 'drill') => void;
}

export default function RandomTab({ problems, eloSystem, onStart }: RandomTabProps) {
  const recommended = eloSystem.getRecommendedRange();
  const [count, setCount] = useState(3);
  const [eloMin, setEloMin] = useState(recommended.comfortable.min);
  const [eloMax, setEloMax] = useState(recommended.comfortable.max);
  const [difficulty, setDifficulty] = useState<string | null>(null);
  const [pattern, setPattern] = useState<PatternType | null>(null);
  const [preview, setPreview] = useState<Problem[] | null>(null);

  const candidateCount = useMemo(() => {
    let c = problems.filter(p => p.elo >= eloMin && p.elo <= eloMax);
    if (difficulty) c = c.filter(p => p.difficulty === difficulty);
    if (pattern) c = c.filter(p => p.pattern === pattern);
    return c.length;
  }, [problems, eloMin, eloMax, difficulty, pattern]);

  const generatePreview = () => {
    let candidates = [...problems];
    candidates = candidates.filter(p => p.elo >= eloMin && p.elo <= eloMax);
    if (difficulty) candidates = candidates.filter(p => p.difficulty === difficulty);
    if (pattern) candidates = candidates.filter(p => p.pattern === pattern);

    // Exclude recently done
    const recent = getSessions().slice(-2);
    const recentIds = new Set(recent.flatMap(s => s.problems.map(p => p.problemId)));
    candidates = candidates.filter(p => !recentIds.has(p.id));

    // Shuffle
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }

    const queue = candidates.slice(0, count);
    setPreview(queue);
  };

  const handleStart = () => {
    if (preview && preview.length > 0) {
      onStart(preview, 'normal');
    } else {
      // Generate and start immediately
      generatePreview();
    }
  };

  const startWithPreview = () => {
    if (preview && preview.length > 0) onStart(preview, 'normal');
  };

  return (
    <div className="w-full max-w-lg mx-auto px-4 sm:px-8 py-10 animate-fade-in">
      <h2 className="text-xl font-bold text-text-primary mb-1" style={{ fontFamily: 'var(--font-display)' }}>Random Session</h2>
      <p className="text-sm text-text-muted mb-8">Problems selected randomly matching your filters.</p>

      {/* Count pills */}
      <div className="mb-8">
        <label className="text-[12px] font-medium text-text-secondary uppercase tracking-wider mb-2 block">How many problems?</label>
        <div className="flex gap-2">
          {[3, 5, 10].map(n => (
            <button
              key={n}
              onClick={() => { setCount(n); setPreview(null); }}
              className={`w-14 h-10 rounded-md text-sm font-medium cursor-pointer transition-all duration-150 ${
                count === n
                  ? 'bg-accent text-white'
                  : 'border border-white/10 text-text-secondary hover:border-white/20'
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      {/* Difficulty pills */}
      <div className="mb-8">
        <label className="text-[12px] font-medium text-text-secondary uppercase tracking-wider mb-2 block">Difficulty</label>
        <div className="flex gap-2">
          <button
            onClick={() => { setDifficulty(null); setPreview(null); }}
            className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-all duration-150 ${
              !difficulty ? 'bg-white/10 text-text-primary' : 'text-text-muted hover:text-text-secondary'
            }`}
          >
            Any
          </button>
          {DIFFICULTIES.map(d => (
            <button
              key={d}
              onClick={() => { setDifficulty(difficulty === d ? null : d); setPreview(null); }}
              className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-all duration-150 ${
                difficulty === d
                  ? d === 'Easy' ? 'bg-success/20 text-success' : d === 'Medium' ? 'bg-warning/20 text-warning' : 'bg-failure/20 text-failure'
                  : 'text-text-muted hover:text-text-secondary'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Elo range */}
      <div className="mb-8">
        <label className="text-[12px] font-medium text-text-secondary uppercase tracking-wider mb-2 block">
          Elo Range
          <span className="normal-case text-text-muted font-normal ml-1">(your rating: ~{Math.round(eloSystem.getRating().rating)})</span>
        </label>
        <div className="flex items-center gap-3">
          <input
            type="number"
            value={eloMin}
            onChange={e => { setEloMin(Number(e.target.value)); setPreview(null); }}
            className="w-24 px-3 py-2 rounded-md bg-white/[0.03] border border-white/10 text-text-primary font-mono text-sm text-center focus:border-accent focus:outline-none"
          />
          <span className="text-text-muted">to</span>
          <input
            type="number"
            value={eloMax}
            onChange={e => { setEloMax(Number(e.target.value)); setPreview(null); }}
            className="w-24 px-3 py-2 rounded-md bg-white/[0.03] border border-white/10 text-text-primary font-mono text-sm text-center focus:border-accent focus:outline-none"
          />
        </div>
        <div className="flex gap-2 mt-2">
          {([
            ['Warmup', recommended.warmup],
            ['Comfortable', recommended.comfortable],
            ['Stretch', recommended.stretch],
          ] as const).map(([label, range]) => (
            <button
              key={label}
              onClick={() => { setEloMin(range.min); setEloMax(range.max); setPreview(null); }}
              className="text-[10px] text-accent hover:underline cursor-pointer"
            >
              {label} ({range.min}\u2013{range.max})
            </button>
          ))}
        </div>
      </div>

      {/* Pattern dropdown */}
      <div className="mb-10">
        <label className="text-[12px] font-medium text-text-secondary uppercase tracking-wider mb-2 block">Pattern</label>
        <select
          value={pattern ?? ''}
          onChange={e => { setPattern((e.target.value || null) as PatternType | null); setPreview(null); }}
          className="w-full px-3 py-2 rounded-md bg-white/[0.03] border border-white/10 text-text-primary text-sm focus:border-accent focus:outline-none cursor-pointer"
        >
          <option value="">Any pattern</option>
          {PATTERNS.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>

      {/* Preview */}
      {preview && preview.length > 0 && (
        <div className="mb-8">
          <label className="text-[12px] font-medium text-text-secondary uppercase tracking-wider mb-2 block">
            Preview ({preview.length} problems)
          </label>
          <div className="space-y-1.5">
            {preview.map(p => (
              <div key={p.id} className="flex items-center gap-2 px-4 py-3 rounded-md bg-surface border border-white/5">
                <span className="text-xs text-text-muted tabular-nums shrink-0">#{p.lcNumber}</span>
                <span className="text-sm text-text-primary truncate">{p.title}</span>
                <span className={`text-[10px] font-medium shrink-0 ${
                  p.difficulty === 'Easy' ? 'text-success' : p.difficulty === 'Medium' ? 'text-warning' : 'text-failure'
                }`}>
                  {p.difficulty}
                </span>
                {p.elo && <span className="text-[10px] text-text-muted tabular-nums shrink-0">~{p.elo}</span>}
              </div>
            ))}
          </div>
        </div>
      )}

      {preview && preview.length === 0 && (
        <div className="mb-8 text-sm text-warning">No problems match your filters. Try adjusting the Elo range or difficulty.</div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between">
        <span className="text-xs text-text-muted">{candidateCount} matching problems</span>
        <div className="flex gap-3">
          {!preview ? (
            <button
              onClick={generatePreview}
              disabled={candidateCount === 0}
              className="rounded-md border border-accent/30 text-accent font-medium text-sm px-6 py-3 cursor-pointer transition-all duration-150 hover:bg-accent/5 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              Preview
            </button>
          ) : (
            <button
              onClick={() => { setPreview(null); }}
              className="rounded-md border border-white/10 text-text-secondary font-medium text-sm px-6 py-3 cursor-pointer transition-all duration-150 hover:bg-white/5"
            >
              Reshuffle
            </button>
          )}
          <button
            onClick={preview ? startWithPreview : handleStart}
            disabled={candidateCount === 0}
            className="rounded-md bg-accent text-white font-medium text-sm px-8 py-3 cursor-pointer transition-all duration-150 hover:brightness-110 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            Start {preview ? preview.length : count} Problems
          </button>
        </div>
      </div>
    </div>
  );
}
