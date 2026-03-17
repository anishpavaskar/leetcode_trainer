import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import type { Problem, PatternType } from '../types';
import { loadLibraryProblems } from '../data/libraryProblems';
import type { LibraryProblem } from '../data/libraryProblems';
import { getSessions } from '../lib/storage';

const PAGE_SIZE = 50;
const MAX_SELECTED = 10;
const DIFFICULTIES = ['Easy', 'Medium', 'Hard'] as const;

const QUICK_TAGS = [
  'Array', 'String', 'Hash Table', 'Dynamic Programming', 'Math',
  'Binary Search', 'Tree', 'Graph', 'Greedy', 'Two Pointers',
  'Stack', 'Linked List', 'Sliding Window', 'Heap (Priority Queue)',
  'Backtracking', 'BFS', 'DFS', 'Union Find', 'Trie',
];

interface PracticeTabProps {
  curatedProblems: Problem[];
  onStartSession: (queue: Problem[], mode: 'normal' | 'drill') => void;
  onSolveStandalone: (problem: LibraryProblem) => void;
}

export default function PracticeTab({ curatedProblems, onStartSession, onSolveStandalone }: PracticeTabProps) {
  const [allProblems, setAllProblems] = useState<LibraryProblem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Map<number, { title: string; lib: LibraryProblem }>>(new Map());

  // Filters
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [difficulty, setDifficulty] = useState<string | null>(null);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [hidePaid, setHidePaid] = useState(true);
  const [showSolvedOnly, setShowSolvedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'id' | 'elo' | 'acceptance'>('id');
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(0);

  // Solved problem IDs
  const solvedIds = useMemo(() => {
    const sessions = getSessions();
    const ids = new Set<number>();
    for (const s of sessions) {
      for (const p of s.problems) {
        if (p.result === 'solved') {
          const num = parseInt(p.problemId.replace('lc-', ''), 10);
          if (!isNaN(num)) ids.add(num);
        }
      }
    }
    return ids;
  }, []);

  // Curated problems by LC number for quick lookup
  const curatedMap = useMemo(() => {
    const m = new Map<number, Problem>();
    for (const p of curatedProblems) m.set(p.lcNumber, p);
    return m;
  }, [curatedProblems]);

  // Load CSV
  useEffect(() => {
    loadLibraryProblems()
      .then(setAllProblems)
      .catch(err => setError(err instanceof Error ? err.message : 'Failed to load problems'))
      .finally(() => setLoading(false));
  }, []);

  // Debounce search
  const handleSearch = useCallback((value: string) => {
    setSearch(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setDebouncedSearch(value);
      setPage(0);
    }, 200);
  }, []);

  useEffect(() => () => { if (debounceRef.current) clearTimeout(debounceRef.current); }, []);

  // Filter + sort
  const filtered = useMemo(() => {
    let result = allProblems;
    if (hidePaid) result = result.filter(p => !p.isPaid);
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
    if (showSolvedOnly) result = result.filter(p => solvedIds.has(p.id));
    const dir = sortAsc ? 1 : -1;
    result = [...result].sort((a, b) => {
      if (sortBy === 'id') return (a.id - b.id) * dir;
      if (sortBy === 'elo') return (a.elo - b.elo) * dir;
      return (a.acceptanceRate - b.acceptanceRate) * dir;
    });
    return result;
  }, [allProblems, debouncedSearch, difficulty, selectedTag, hidePaid, showSolvedOnly, sortBy, sortAsc, solvedIds]);

  const pageProblems = useMemo(() => filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE), [filtered, page]);
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);

  const handleSort = (col: 'id' | 'elo' | 'acceptance') => {
    if (sortBy === col) setSortAsc(!sortAsc);
    else { setSortBy(col); setSortAsc(col === 'id'); }
  };

  const sortIcon = (col: string) => {
    if (sortBy !== col) return '';
    return sortAsc ? ' \u25B2' : ' \u25BC';
  };

  const toggleSelect = (p: LibraryProblem) => {
    setSelected(prev => {
      const next = new Map(prev);
      if (next.has(p.id)) {
        next.delete(p.id);
      } else if (next.size < MAX_SELECTED) {
        next.set(p.id, { title: p.title, lib: p });
      }
      return next;
    });
  };

  const handleStartSession = () => {
    const queue: Problem[] = [];
    for (const [id, { title, lib }] of selected) {
      const curated = curatedMap.get(id);
      if (curated) {
        queue.push(curated);
      } else {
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
    if (queue.length > 0) onStartSession(queue, 'normal');
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-sm text-text-muted animate-pulse">Loading library...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-sm text-failure">{error}</div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col animate-fade-in">
      {/* Selected pills */}
      {selected.size > 0 && (
        <div className="px-5 py-2.5 border-b border-border bg-surface shrink-0">
          <div className="flex flex-wrap gap-1.5 items-center">
            <span className="text-[10px] text-text-muted uppercase tracking-wider mr-1">Selected ({selected.size}):</span>
            {Array.from(selected.entries()).map(([id, { title, lib }]) => (
              <button
                key={id}
                onClick={() => toggleSelect(lib)}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent/10 text-accent text-[11px] font-medium cursor-pointer hover:bg-accent/20 transition-colors"
              >
                {title} <span className="text-accent/60">&times;</span>
              </button>
            ))}
            <button
              onClick={handleStartSession}
              className="ml-3 rounded-md bg-accent text-white font-medium text-xs px-4 py-1.5 cursor-pointer transition-all duration-150 hover:brightness-110"
            >
              Start Session with {selected.size} problem{selected.size !== 1 ? 's' : ''}
            </button>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="px-5 py-3 border-b border-border bg-bg shrink-0">
        <input
          type="text"
          value={search}
          onChange={e => handleSearch(e.target.value)}
          placeholder="Search by name, number, or tag..."
          className="w-full px-3 h-9 rounded-md bg-white/[0.03] border border-white/10 text-text-primary text-sm focus:border-accent focus:outline-none transition-colors duration-150 placeholder:text-text-muted mb-3"
        />
        <div className="flex flex-wrap items-center gap-2">
          {DIFFICULTIES.map(d => (
            <button
              key={d}
              onClick={() => { setDifficulty(difficulty === d ? null : d); setPage(0); }}
              className={`text-[11px] font-medium rounded-full px-2.5 py-1 cursor-pointer transition-all duration-150 ${
                difficulty === d
                  ? d === 'Easy' ? 'bg-success text-white' : d === 'Medium' ? 'bg-warning text-white' : 'bg-failure text-white'
                  : d === 'Easy' ? 'text-success bg-success/10 hover:bg-success/20' : d === 'Medium' ? 'text-warning bg-warning/10 hover:bg-warning/20' : 'text-failure bg-failure/10 hover:bg-failure/20'
              }`}
            >
              {d}
            </button>
          ))}
          <span className="w-px h-4 bg-white/10" />
          <select
            value={selectedTag || ''}
            onChange={e => { setSelectedTag(e.target.value || null); setPage(0); }}
            className="text-[11px] h-7 rounded-md bg-white/[0.03] border border-white/10 text-text-secondary px-2 cursor-pointer focus:outline-none focus:border-accent"
          >
            <option value="">All Tags</option>
            {QUICK_TAGS.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <span className="w-px h-4 bg-white/10" />
          <label className="flex items-center gap-1.5 text-[11px] text-text-secondary cursor-pointer">
            <input type="checkbox" checked={hidePaid} onChange={e => { setHidePaid(e.target.checked); setPage(0); }} className="accent-accent" />
            Hide Premium
          </label>
          <label className="flex items-center gap-1.5 text-[11px] text-text-secondary cursor-pointer">
            <input type="checkbox" checked={showSolvedOnly} onChange={e => { setShowSolvedOnly(e.target.checked); setPage(0); }} className="accent-accent" />
            Solved Only
          </label>
          <span className="ml-auto text-xs text-text-muted tabular-nums">{filtered.length.toLocaleString()} problems</span>
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-y-auto min-h-0">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-surface z-10">
            <tr className="text-[11px] text-text-muted uppercase tracking-wider">
              <th className="py-2 px-3 w-8 font-medium"></th>
              <th className="text-left py-2 px-3 font-medium w-16 cursor-pointer select-none" onClick={() => handleSort('id')}>
                #{sortIcon('id')}
              </th>
              <th className="text-left py-2 px-2 font-medium">Title</th>
              <th className="text-left py-2 px-2 font-medium w-20">Diff</th>
              <th className="text-left py-2 px-2 font-medium w-24 cursor-pointer select-none" onClick={() => handleSort('acceptance')}>
                Accept{sortIcon('acceptance')}
              </th>
              <th className="text-left py-2 px-2 font-medium w-20 cursor-pointer select-none" onClick={() => handleSort('elo')}>
                Elo{sortIcon('elo')}
              </th>
              <th className="text-left py-2 px-2 font-medium w-48">Tags</th>
              <th className="text-right py-2 px-5 font-medium w-24">Status</th>
            </tr>
          </thead>
          <tbody>
            {pageProblems.map(p => {
              const isSolved = solvedIds.has(p.id);
              const isChecked = selected.has(p.id);
              return (
                <tr
                  key={p.id}
                  className={`border-t border-white/[0.03] transition-colors duration-100 group ${isChecked ? 'bg-accent/5' : 'hover:bg-white/[0.02]'}`}
                >
                  <td className="py-2 px-3">
                    <div
                      onClick={(e) => { e.stopPropagation(); toggleSelect(p); }}
                      className={`w-4 h-4 rounded border flex items-center justify-center text-[10px] cursor-pointer transition-all ${
                        isChecked ? 'bg-accent border-accent text-white' : 'border-white/20 hover:border-white/40'
                      }`}
                    >
                      {isChecked && '\u2713'}
                    </div>
                  </td>
                  <td className="py-2 px-3 text-text-muted tabular-nums">{p.id}</td>
                  <td className="py-2 px-2">
                    <button
                      onClick={() => onSolveStandalone(p)}
                      className="text-text-primary hover:text-accent cursor-pointer transition-colors duration-150 text-left"
                    >
                      {p.title}
                    </button>
                  </td>
                  <td className="py-2 px-2">
                    <span className={`text-[11px] font-medium ${
                      p.difficulty === 'Easy' ? 'text-success' : p.difficulty === 'Medium' ? 'text-warning' : 'text-failure'
                    }`}>
                      {p.difficulty}
                    </span>
                  </td>
                  <td className="py-2 px-2 text-text-secondary tabular-nums">{p.acceptanceRate.toFixed(1)}%</td>
                  <td className="py-2 px-2">
                    <span className={`text-[11px] font-medium tabular-nums ${
                      p.elo < 1400 ? 'text-success' : p.elo < 1700 ? 'text-accent' : p.elo < 2000 ? 'text-warning' : 'text-failure'
                    }`}>
                      {p.elo ? `~${Math.round(p.elo)}` : '\u2014'}
                    </span>
                  </td>
                  <td className="py-2 px-2">
                    <div className="flex flex-wrap gap-1">
                      {p.tags.slice(0, 3).map(t => (
                        <span
                          key={t}
                          onClick={() => { setSelectedTag(t); setPage(0); }}
                          className="text-[10px] text-text-muted bg-white/[0.04] rounded px-1.5 py-0.5 cursor-pointer hover:text-text-secondary hover:bg-white/[0.06] transition-colors duration-150"
                        >
                          {t}
                        </span>
                      ))}
                      {p.tags.length > 3 && <span className="text-[10px] text-text-muted">+{p.tags.length - 3}</span>}
                    </div>
                  </td>
                  <td className="py-2 px-5 text-right">
                    {isSolved ? (
                      <span className="text-[10px] font-medium text-success">Solved</span>
                    ) : (
                      <button
                        onClick={() => onSolveStandalone(p)}
                        className="text-[10px] font-medium text-accent opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity duration-150"
                      >
                        Solve &rarr;
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
            {pageProblems.length === 0 && (
              <tr>
                <td colSpan={8} className="py-12 text-center text-text-muted text-sm">
                  No problems match your filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-5 py-2.5 border-t border-border bg-bg shrink-0">
          <button
            onClick={() => setPage(Math.max(0, page - 1))}
            disabled={page === 0}
            className="text-xs text-text-secondary hover:text-text-primary cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed transition-colors duration-150"
          >
            &larr; Prev
          </button>
          <span className="text-xs text-text-muted tabular-nums">
            Page {page + 1} of {totalPages}
          </span>
          <button
            onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
            disabled={page >= totalPages - 1}
            className="text-xs text-text-secondary hover:text-text-primary cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed transition-colors duration-150"
          >
            Next &rarr;
          </button>
        </div>
      )}
    </div>
  );
}
