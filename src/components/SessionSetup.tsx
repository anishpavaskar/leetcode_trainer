import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import type { Problem, PatternType } from '../types';
import type { LibraryProblem } from '../data/libraryProblems';
import { loadLibraryProblems } from '../data/libraryProblems';
import { selectWeaknessProblems } from '../lib/problemSelector';
import { getAllAttempts, getSessions } from '../lib/storage';
import type { EloRatingSystem } from '../lib/elo';

type SessionMode = 'random' | 'pick' | 'drill';

interface SessionSetupProps {
  problems: Problem[];          // curated problems for random/drill
  eloSystem: EloRatingSystem;
  onStart: (queue: Problem[], mode: 'normal' | 'drill') => void;
  onCancel: () => void;
}

const DIFFICULTIES = ['Easy', 'Medium', 'Hard'] as const;

const PATTERNS: PatternType[] = [
  'Two Pointers', 'Sliding Window', 'Binary Search', 'BFS', 'DFS',
  'Topological Sort', 'Dynamic Programming', 'Greedy', 'Hashmap',
  'Heap', 'Monotonic Stack', 'Trie', 'Union Find', 'Backtracking',
  'Interval', 'Prefix Sum', 'Bit Manipulation',
];

const PICK_PAGE_SIZE = 30;

const QUICK_TAGS = [
  'Array', 'String', 'Hash Table', 'Dynamic Programming', 'Math',
  'Binary Search', 'Tree', 'Graph', 'Greedy', 'Two Pointers',
  'Stack', 'Linked List', 'Sliding Window', 'Heap (Priority Queue)',
  'Backtracking', 'BFS', 'DFS',
];

export default function SessionSetup({ problems, eloSystem, onStart, onCancel }: SessionSetupProps) {
  const [mode, setMode] = useState<SessionMode>('random');

  return (
    <div className="h-full flex flex-col animate-fade-in">
      {/* Mode picker */}
      <div className="flex items-center justify-center gap-2 py-5 border-b border-border shrink-0">
        {([
          ['random', 'Random'],
          ['pick', 'Pick Problems'],
          ['drill', 'Drill Weaknesses'],
        ] as const).map(([m, label]) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`px-5 py-2 rounded-md text-sm font-medium cursor-pointer transition-all duration-150 ${
              mode === m
                ? 'bg-accent text-white'
                : 'border border-white/10 text-text-secondary hover:text-text-primary hover:border-white/20'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Mode content */}
      <div className="flex-1 min-h-0 overflow-y-auto">
        {mode === 'random' && (
          <RandomMode problems={problems} eloSystem={eloSystem} onStart={onStart} onCancel={onCancel} />
        )}
        {mode === 'pick' && (
          <PickMode problems={problems} onStart={onStart} onCancel={onCancel} />
        )}
        {mode === 'drill' && (
          <DrillMode problems={problems} onStart={onStart} onCancel={onCancel} />
        )}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   RANDOM MODE
   ═══════════════════════════════════════════════════════════════ */

function RandomMode({
  problems,
  eloSystem,
  onStart,
  onCancel,
}: {
  problems: Problem[];
  eloSystem: EloRatingSystem;
  onStart: (queue: Problem[], mode: 'normal' | 'drill') => void;
  onCancel: () => void;
}) {
  const recommended = eloSystem.getRecommendedRange();
  const [count, setCount] = useState(3);
  const [eloMin, setEloMin] = useState(recommended.comfortable.min);
  const [eloMax, setEloMax] = useState(recommended.comfortable.max);
  const [difficulty, setDifficulty] = useState<string | null>(null);
  const [pattern, setPattern] = useState<PatternType | null>(null);

  const handleStart = () => {
    let candidates = [...problems];

    // Filter by elo range
    candidates = candidates.filter(p => p.elo >= eloMin && p.elo <= eloMax);

    // Filter by difficulty
    if (difficulty) {
      candidates = candidates.filter(p => p.difficulty === difficulty);
    }

    // Filter by pattern
    if (pattern) {
      candidates = candidates.filter(p => p.pattern === pattern);
    }

    // Exclude recently done
    const recent = getSessions().slice(-2);
    const recentIds = new Set(recent.flatMap(s => s.problems.map(p => p.problemId)));
    candidates = candidates.filter(p => !recentIds.has(p.id));

    // Shuffle and pick
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }

    const queue = candidates.slice(0, count);
    if (queue.length === 0) return;
    onStart(queue, 'normal');
  };

  const candidateCount = useMemo(() => {
    let c = problems.filter(p => p.elo >= eloMin && p.elo <= eloMax);
    if (difficulty) c = c.filter(p => p.difficulty === difficulty);
    if (pattern) c = c.filter(p => p.pattern === pattern);
    return c.length;
  }, [problems, eloMin, eloMax, difficulty, pattern]);

  return (
    <div className="max-w-lg mx-auto py-8 px-4">
      <h2 className="text-xl font-semibold text-text-primary mb-1">Random Session</h2>
      <p className="text-sm text-text-muted mb-6">Problems selected from your curated pool matching filters below.</p>

      {/* Count */}
      <div className="mb-6">
        <label className="text-[12px] font-medium text-text-secondary uppercase tracking-wider mb-2 block">How many problems?</label>
        <div className="flex gap-2">
          {[3, 5, 10].map(n => (
            <button
              key={n}
              onClick={() => setCount(n)}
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

      {/* Elo range */}
      <div className="mb-6">
        <label className="text-[12px] font-medium text-text-secondary uppercase tracking-wider mb-2 block">
          Elo Range
          <span className="normal-case text-text-muted font-normal ml-1">(your rating: ~{Math.round(eloSystem.getRating().rating)})</span>
        </label>
        <div className="flex items-center gap-3">
          <input
            type="number"
            value={eloMin}
            onChange={e => setEloMin(Number(e.target.value))}
            className="w-24 px-3 py-2 rounded-md bg-white/[0.03] border border-white/10 text-text-primary font-mono text-sm text-center focus:border-accent focus:outline-none"
          />
          <span className="text-text-muted">to</span>
          <input
            type="number"
            value={eloMax}
            onChange={e => setEloMax(Number(e.target.value))}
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
              onClick={() => { setEloMin(range.min); setEloMax(range.max); }}
              className="text-[10px] text-accent hover:underline cursor-pointer"
            >
              {label} ({range.min}–{range.max})
            </button>
          ))}
        </div>
      </div>

      {/* Difficulty */}
      <div className="mb-6">
        <label className="text-[12px] font-medium text-text-secondary uppercase tracking-wider mb-2 block">Difficulty</label>
        <div className="flex gap-2">
          <button
            onClick={() => setDifficulty(null)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-all duration-150 ${
              !difficulty ? 'bg-white/10 text-text-primary' : 'text-text-muted hover:text-text-secondary'
            }`}
          >
            Any
          </button>
          {DIFFICULTIES.map(d => (
            <button
              key={d}
              onClick={() => setDifficulty(difficulty === d ? null : d)}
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

      {/* Pattern */}
      <div className="mb-8">
        <label className="text-[12px] font-medium text-text-secondary uppercase tracking-wider mb-2 block">Pattern</label>
        <select
          value={pattern ?? ''}
          onChange={e => setPattern((e.target.value || null) as PatternType | null)}
          className="w-full px-3 py-2 rounded-md bg-white/[0.03] border border-white/10 text-text-primary text-sm focus:border-accent focus:outline-none cursor-pointer"
        >
          <option value="">Any pattern</option>
          {PATTERNS.map(p => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between">
        <span className="text-xs text-text-muted">{candidateCount} matching problems</span>
        <div className="flex gap-3">
          <button onClick={onCancel} className="text-sm text-text-muted hover:text-text-secondary cursor-pointer transition-colors">
            Cancel
          </button>
          <button
            onClick={handleStart}
            disabled={candidateCount === 0}
            className="rounded-md bg-accent text-white font-medium text-sm px-6 py-2.5 cursor-pointer transition-all duration-150 hover:brightness-110 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            Start {count} Problems
          </button>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   PICK PROBLEMS MODE
   ═══════════════════════════════════════════════════════════════ */

function PickMode({
  problems,
  onStart,
  onCancel,
}: {
  problems: Problem[];
  onStart: (queue: Problem[], mode: 'normal' | 'drill') => void;
  onCancel: () => void;
}) {
  const [allLibrary, setAllLibrary] = useState<LibraryProblem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Map<number, { title: string }>>(new Map());

  // Filters
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [difficulty, setDifficulty] = useState<string | null>(null);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [page, setPage] = useState(0);

  useEffect(() => {
    loadLibraryProblems()
      .then(setAllLibrary)
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = useCallback((value: string) => {
    setSearch(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setDebouncedSearch(value);
      setPage(0);
    }, 200);
  }, []);

  useEffect(() => () => { if (debounceRef.current) clearTimeout(debounceRef.current); }, []);

  const filtered = useMemo(() => {
    let result = allLibrary.filter(p => !p.isPaid);
    if (debouncedSearch) {
      const lower = debouncedSearch.toLowerCase();
      const numSearch = parseInt(debouncedSearch, 10);
      result = result.filter(p =>
        p.title.toLowerCase().includes(lower) ||
        p.tags.some(t => t.toLowerCase().includes(lower)) ||
        (!isNaN(numSearch) && p.id === numSearch)
      );
    }
    if (difficulty) result = result.filter(p => p.difficulty === difficulty);
    if (selectedTag) result = result.filter(p => p.tags.includes(selectedTag));
    return result;
  }, [allLibrary, debouncedSearch, difficulty, selectedTag]);

  const pageProblems = useMemo(() => filtered.slice(page * PICK_PAGE_SIZE, (page + 1) * PICK_PAGE_SIZE), [filtered, page]);
  const totalPages = Math.ceil(filtered.length / PICK_PAGE_SIZE);

  // Map curated problems by LC number for quick lookup
  const curatedMap = useMemo(() => {
    const m = new Map<number, Problem>();
    for (const p of problems) m.set(p.lcNumber, p);
    return m;
  }, [problems]);

  const toggleSelect = (p: LibraryProblem) => {
    setSelected(prev => {
      const next = new Map(prev);
      if (next.has(p.id)) {
        next.delete(p.id);
      } else if (next.size < 15) {
        next.set(p.id, { title: p.title });
      }
      return next;
    });
  };

  const handleStart = () => {
    // Build Problem[] queue from selected. Use curated version if available, otherwise build a minimal Problem
    const queue: Problem[] = [];
    for (const [id, { title }] of selected) {
      const curated = curatedMap.get(id);
      if (curated) {
        queue.push(curated);
      } else {
        // Find library problem for metadata
        const lib = allLibrary.find(p => p.id === id);
        if (!lib) continue;
        queue.push({
          id: `lc-${id}`,
          title,
          lcNumber: id,
          url: `https://leetcode.com/problems/${lib.slug}/`,
          slug: lib.slug,
          description: '',
          constraints: '',
          pattern: 'Hashmap' as PatternType,
          tier: 1,
          difficulty: lib.difficulty,
          optimalComplexity: { time: '', space: '' },
          optimalApproach: '',
          elo: lib.elo,
        });
      }
    }
    if (queue.length > 0) onStart(queue, 'normal');
  };

  if (loading) {
    return <div className="flex items-center justify-center py-20 text-text-muted text-sm animate-pulse">Loading problems...</div>;
  }

  return (
    <div className="flex flex-col h-full">
      {/* Selected pills */}
      {selected.size > 0 && (
        <div className="px-4 py-2.5 border-b border-border bg-surface shrink-0">
          <div className="flex flex-wrap gap-1.5 items-center">
            <span className="text-[10px] text-text-muted uppercase tracking-wider mr-1">Selected ({selected.size}):</span>
            {Array.from(selected.entries()).map(([id, { title }]) => (
              <button
                key={id}
                onClick={() => toggleSelect({ id, title } as LibraryProblem)}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent/10 text-accent text-[11px] font-medium cursor-pointer hover:bg-accent/20 transition-colors"
              >
                {title} <span className="text-accent/60">&times;</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="px-4 py-2.5 border-b border-border shrink-0 space-y-2">
        <input
          type="text"
          value={search}
          onChange={e => handleSearch(e.target.value)}
          placeholder="Search by name, number, or tag..."
          className="w-full px-3 py-2 rounded-md bg-white/[0.03] border border-white/10 text-text-primary text-sm focus:border-accent focus:outline-none"
        />
        <div className="flex items-center gap-2 flex-wrap">
          {DIFFICULTIES.map(d => (
            <button
              key={d}
              onClick={() => setDifficulty(difficulty === d ? null : d)}
              className={`px-2.5 py-1 rounded text-[11px] font-medium cursor-pointer transition-all duration-150 ${
                difficulty === d
                  ? d === 'Easy' ? 'bg-success/20 text-success' : d === 'Medium' ? 'bg-warning/20 text-warning' : 'bg-failure/20 text-failure'
                  : 'text-text-muted hover:text-text-secondary border border-white/5'
              }`}
            >
              {d}
            </button>
          ))}
          <span className="w-px h-4 bg-white/10" />
          {QUICK_TAGS.slice(0, 8).map(t => (
            <button
              key={t}
              onClick={() => setSelectedTag(selectedTag === t ? null : t)}
              className={`px-2 py-0.5 rounded text-[10px] cursor-pointer transition-all duration-150 ${
                selectedTag === t ? 'bg-accent/15 text-accent' : 'text-text-muted hover:text-text-secondary'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 min-h-0 overflow-y-auto">
        <table className="w-full text-left">
          <thead className="sticky top-0 bg-bg z-10">
            <tr className="border-b border-border text-[11px] text-text-muted uppercase tracking-wider">
              <th className="py-2 px-3 w-8"></th>
              <th className="py-2 px-3 w-16">#</th>
              <th className="py-2 px-3">Title</th>
              <th className="py-2 px-3 w-20">Diff</th>
              <th className="py-2 px-3 w-16">Elo</th>
            </tr>
          </thead>
          <tbody>
            {pageProblems.map(p => {
              const isChecked = selected.has(p.id);
              return (
                <tr
                  key={p.id}
                  onClick={() => toggleSelect(p)}
                  className={`border-b border-white/[0.03] cursor-pointer transition-colors duration-100 ${
                    isChecked ? 'bg-accent/5' : 'hover:bg-white/[0.02]'
                  }`}
                >
                  <td className="py-1.5 px-3">
                    <div className={`w-4 h-4 rounded border flex items-center justify-center text-[10px] transition-all ${
                      isChecked ? 'bg-accent border-accent text-white' : 'border-white/20'
                    }`}>
                      {isChecked && '\u2713'}
                    </div>
                  </td>
                  <td className="py-1.5 px-3 text-xs text-text-muted tabular-nums">{p.id}</td>
                  <td className="py-1.5 px-3 text-sm text-text-primary">{p.title}</td>
                  <td className="py-1.5 px-3">
                    <span className={`text-[10px] font-medium ${
                      p.difficulty === 'Easy' ? 'text-success' : p.difficulty === 'Medium' ? 'text-warning' : 'text-failure'
                    }`}>
                      {p.difficulty}
                    </span>
                  </td>
                  <td className="py-1.5 px-3">
                    <span className={`text-[10px] font-medium tabular-nums ${
                      p.elo < 1400 ? 'text-success' : p.elo < 1700 ? 'text-accent' : p.elo < 2000 ? 'text-warning' : 'text-failure'
                    }`}>
                      {p.elo ? `~${Math.round(p.elo)}` : '—'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between px-4 py-3 border-t border-border bg-surface shrink-0">
        <div className="flex items-center gap-3">
          {totalPages > 1 && (
            <div className="flex items-center gap-1.5 text-xs text-text-muted">
              <button
                onClick={() => setPage(p => Math.max(0, p - 1))}
                disabled={page === 0}
                className="px-2 py-1 rounded border border-white/10 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white/5"
              >
                Prev
              </button>
              <span className="tabular-nums">{page + 1} / {totalPages}</span>
              <button
                onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                disabled={page >= totalPages - 1}
                className="px-2 py-1 rounded border border-white/10 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white/5"
              >
                Next
              </button>
            </div>
          )}
          <span className="text-xs text-text-muted">{filtered.length} problems</span>
        </div>
        <div className="flex gap-3">
          <button onClick={onCancel} className="text-sm text-text-muted hover:text-text-secondary cursor-pointer transition-colors">
            Cancel
          </button>
          <button
            onClick={handleStart}
            disabled={selected.size === 0}
            className="rounded-md bg-accent text-white font-medium text-sm px-6 py-2.5 cursor-pointer transition-all duration-150 hover:brightness-110 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            Start with {selected.size} Problem{selected.size !== 1 ? 's' : ''}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   DRILL WEAKNESSES MODE
   ═══════════════════════════════════════════════════════════════ */

function DrillMode({
  problems,
  onStart,
  onCancel,
}: {
  problems: Problem[];
  onStart: (queue: Problem[], mode: 'normal' | 'drill') => void;
  onCancel: () => void;
}) {
  const history = useMemo(() => getAllAttempts(), []);

  // Compute weak patterns
  const weakPatterns = useMemo(() => {
    const acc: Record<string, { correct: number; total: number }> = {};
    for (const a of history) {
      if (!acc[a.actualPattern]) acc[a.actualPattern] = { correct: 0, total: 0 };
      acc[a.actualPattern].total++;
      if (a.userPattern === a.actualPattern) acc[a.actualPattern].correct++;
    }
    return Object.entries(acc)
      .filter(([, { correct, total }]) => total >= 2 && correct / total < 0.5)
      .sort((a, b) => (a[1].correct / a[1].total) - (b[1].correct / b[1].total))
      .map(([p, { correct, total }]) => ({ pattern: p, accuracy: Math.round((correct / total) * 100), total }));
  }, [history]);

  const [queue, setQueue] = useState<Problem[]>(() => selectWeaknessProblems(problems, history, 5));

  const removeProblem = (idx: number) => {
    setQueue(prev => prev.filter((_, i) => i !== idx));
  };

  const handleStart = () => {
    if (queue.length > 0) onStart(queue, 'drill');
  };

  if (history.length < 4) {
    return (
      <div className="max-w-lg mx-auto py-12 px-4 text-center">
        <h2 className="text-xl font-semibold text-text-primary mb-2">Not Enough Data</h2>
        <p className="text-sm text-text-secondary mb-6">
          Complete at least 4 problems in the Train flow so we can identify your weak patterns.
        </p>
        <button onClick={onCancel} className="text-sm text-accent hover:underline cursor-pointer">
          Go back
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto py-8 px-4">
      <h2 className="text-xl font-semibold text-text-primary mb-1">Drill Weaknesses</h2>
      <p className="text-sm text-text-muted mb-5">
        Auto-selected problems targeting your weakest patterns.
      </p>

      {/* Weak patterns */}
      {weakPatterns.length > 0 && (
        <div className="mb-6">
          <label className="text-[12px] font-medium text-text-secondary uppercase tracking-wider mb-2 block">Targeting weak patterns</label>
          <div className="flex flex-wrap gap-2">
            {weakPatterns.map(({ pattern, accuracy }) => (
              <span
                key={pattern}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-failure/10 text-failure text-xs font-medium"
              >
                {pattern}
                <span className="text-failure/60">{accuracy}%</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Selected problems */}
      <div className="mb-6">
        <label className="text-[12px] font-medium text-text-secondary uppercase tracking-wider mb-2 block">
          Problems ({queue.length})
        </label>
        <div className="space-y-1.5">
          {queue.map((p, idx) => (
            <div key={p.id} className="flex items-center justify-between px-3 py-2 rounded-md bg-surface border border-white/5">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-xs text-text-muted tabular-nums shrink-0">#{p.lcNumber}</span>
                <span className="text-sm text-text-primary truncate">{p.title}</span>
                <span className={`text-[10px] font-medium shrink-0 ${
                  p.difficulty === 'Easy' ? 'text-success' : p.difficulty === 'Medium' ? 'text-warning' : 'text-failure'
                }`}>
                  {p.difficulty}
                </span>
                <span className="text-[10px] text-text-muted shrink-0">{p.pattern}</span>
              </div>
              <button
                onClick={() => removeProblem(idx)}
                className="text-text-muted hover:text-failure text-xs cursor-pointer transition-colors shrink-0 ml-2"
              >
                &times;
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-3">
        <button onClick={onCancel} className="text-sm text-text-muted hover:text-text-secondary cursor-pointer transition-colors">
          Cancel
        </button>
        <button
          onClick={handleStart}
          disabled={queue.length === 0}
          className="rounded-md bg-accent text-white font-medium text-sm px-6 py-2.5 cursor-pointer transition-all duration-150 hover:brightness-110 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          Start Drill ({queue.length} problems)
        </button>
      </div>
    </div>
  );
}
