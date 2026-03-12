import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { loadLibraryProblems } from '../data/libraryProblems';
import type { LibraryProblem } from '../data/libraryProblems';
import { getSessions } from '../lib/storage';
import { problems as curatedProblems } from '../data/problems';

const PAGE_SIZE = 50;
const DIFFICULTIES = ['Easy', 'Medium', 'Hard'] as const;

// Common tags to show as quick filters
const QUICK_TAGS = [
  'Array', 'String', 'Hash Table', 'Dynamic Programming', 'Math',
  'Binary Search', 'Tree', 'Graph', 'Greedy', 'Two Pointers',
  'Stack', 'Linked List', 'Sliding Window', 'Heap (Priority Queue)',
  'Backtracking', 'BFS', 'DFS', 'Union Find', 'Trie',
];

interface LibraryProps {
  onSolve: (problem: LibraryProblem, isCurated: boolean) => void;
  onBack: () => void;
  onStartSession: () => void;
}

export default function Library({ onSolve, onBack, onStartSession }: LibraryProps) {
  const [allProblems, setAllProblems] = useState<LibraryProblem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState<string | null>(null);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [hidePaid, setHidePaid] = useState(true);
  const [showSolvedOnly, setShowSolvedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'id' | 'elo' | 'acceptance'>('id');
  const [sortAsc, setSortAsc] = useState(true);

  // Pagination
  const [page, setPage] = useState(0);

  // Debounced search
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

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

  // Curated problem LC numbers
  const curatedIds = useMemo(() => {
    return new Set(curatedProblems.map(p => p.lcNumber));
  }, []);

  // Load CSV
  useEffect(() => {
    loadLibraryProblems()
      .then(setAllProblems)
      .catch(err => setError(err instanceof Error ? err.message : 'Failed to load problems'))
      .finally(() => setLoading(false));
  }, []);

  // Debounce search input
  const handleSearch = useCallback((value: string) => {
    setSearch(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setDebouncedSearch(value);
      setPage(0);
    }, 200);
  }, []);

  // Cleanup
  useEffect(() => () => { if (debounceRef.current) clearTimeout(debounceRef.current); }, []);

  // Filter + sort
  const filtered = useMemo(() => {
    let result = allProblems;

    // Search
    if (debouncedSearch) {
      const lower = debouncedSearch.toLowerCase();
      const numSearch = parseInt(debouncedSearch, 10);
      result = result.filter(p =>
        p.title.toLowerCase().includes(lower) ||
        p.tags.some(t => t.toLowerCase().includes(lower)) ||
        (!isNaN(numSearch) && p.id === numSearch)
      );
    }

    // Difficulty
    if (difficulty) {
      result = result.filter(p => p.difficulty === difficulty);
    }

    // Tag
    if (selectedTag) {
      result = result.filter(p => p.tags.includes(selectedTag));
    }

    // Hide paid
    if (hidePaid) {
      result = result.filter(p => !p.isPaid);
    }

    // Solved only
    if (showSolvedOnly) {
      result = result.filter(p => solvedIds.has(p.id));
    }

    // Sort
    const dir = sortAsc ? 1 : -1;
    result = [...result].sort((a, b) => {
      if (sortBy === 'id') return (a.id - b.id) * dir;
      if (sortBy === 'elo') return (a.elo - b.elo) * dir;
      return (a.acceptanceRate - b.acceptanceRate) * dir;
    });

    return result;
  }, [allProblems, debouncedSearch, difficulty, selectedTag, hidePaid, showSolvedOnly, sortBy, sortAsc, solvedIds]);

  // Paginated slice
  const pageProblems = useMemo(() => {
    return filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  }, [filtered, page]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);

  const handleSort = (col: 'id' | 'elo' | 'acceptance') => {
    if (sortBy === col) {
      setSortAsc(!sortAsc);
    } else {
      setSortBy(col);
      setSortAsc(col === 'id');
    }
  };

  const sortIcon = (col: string) => {
    if (sortBy !== col) return '';
    return sortAsc ? ' \u25B2' : ' \u25BC';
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
      {/* Top bar */}
      <div className="px-5 py-3 border-b border-border bg-bg shrink-0">
        <div className="flex items-center justify-between mb-3">
          <button
            onClick={onBack}
            className="text-sm text-text-secondary hover:text-text-primary cursor-pointer transition-colors duration-150"
          >
            &larr; Back to Dashboard
          </button>
          <span className="text-xs text-text-muted tabular-nums">{filtered.length.toLocaleString()} problems</span>
        </div>

        {/* Search */}
        <input
          type="text"
          value={search}
          onChange={e => handleSearch(e.target.value)}
          placeholder="Search by name, number, or tag..."
          className="w-full px-3 h-9 rounded-md bg-white/[0.03] border border-white/10 text-text-primary text-sm focus:border-accent focus:outline-none transition-colors duration-150 placeholder:text-text-muted mb-3"
        />

        {/* Filters row */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Difficulty */}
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

          {/* Tag dropdown */}
          <select
            value={selectedTag || ''}
            onChange={e => { setSelectedTag(e.target.value || null); setPage(0); }}
            className="text-[11px] h-7 rounded-md bg-white/[0.03] border border-white/10 text-text-secondary px-2 cursor-pointer focus:outline-none focus:border-accent"
          >
            <option value="">All Tags</option>
            {QUICK_TAGS.map(t => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>

          <span className="w-px h-4 bg-white/10" />

          {/* Toggles */}
          <label className="flex items-center gap-1.5 text-[11px] text-text-secondary cursor-pointer">
            <input
              type="checkbox"
              checked={hidePaid}
              onChange={e => { setHidePaid(e.target.checked); setPage(0); }}
              className="accent-accent"
            />
            Hide Premium
          </label>
          <label className="flex items-center gap-1.5 text-[11px] text-text-secondary cursor-pointer">
            <input
              type="checkbox"
              checked={showSolvedOnly}
              onChange={e => { setShowSolvedOnly(e.target.checked); setPage(0); }}
              className="accent-accent"
            />
            Solved Only
          </label>
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-y-auto min-h-0">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-surface z-10">
            <tr className="text-[11px] text-text-muted uppercase tracking-wider">
              <th className="text-left py-2 px-5 font-medium w-16 cursor-pointer select-none" onClick={() => handleSort('id')}>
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
              const isCurated = curatedIds.has(p.id);
              const isSolved = solvedIds.has(p.id);
              return (
                <tr
                  key={p.id}
                  className="border-t border-white/[0.03] hover:bg-white/[0.02] transition-colors duration-100 group"
                >
                  <td className="py-2 px-5 text-text-muted tabular-nums">{p.id}</td>
                  <td className="py-2 px-2">
                    <button
                      onClick={() => onSolve(p, isCurated)}
                      className="text-text-primary hover:text-accent cursor-pointer transition-colors duration-150 text-left"
                    >
                      {p.title}
                    </button>
                    {isCurated && (
                      <span className="ml-2 text-[9px] font-medium bg-accent/10 text-accent rounded px-1.5 py-0.5 uppercase">
                        curated
                      </span>
                    )}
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
                      {p.elo ? Math.round(p.elo) : '—'}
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
                      {p.tags.length > 3 && (
                        <span className="text-[10px] text-text-muted">+{p.tags.length - 3}</span>
                      )}
                    </div>
                  </td>
                  <td className="py-2 px-5 text-right">
                    {isSolved ? (
                      <span className="text-[10px] font-medium text-success">Solved</span>
                    ) : (
                      <button
                        onClick={() => onSolve(p, isCurated)}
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
                <td colSpan={7} className="py-12 text-center text-text-muted text-sm">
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
