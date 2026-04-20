import { useEffect, useMemo, useRef, useState } from 'react';

const LOCAL_PREFIX = 'recurse-desc-';
const IS_LOCALHOST = typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

interface ProblemInput {
  id: number;
  title: string;
  difficulty: string;
  topicTags: string;
  description?: string;
}

interface DescriptionState {
  problemId: number;
  status: 'idle' | 'loaded';
  value: string | null;
}

/**
 * Unified hook for problem descriptions.
 *
 * Resolution order:
 * 1. problem.description (if non-empty) → immediate
 * 2. localStorage cache → immediate
 * 3. API fetch → async, caches to localStorage
 * 4. On localhost without API → "Description not available"
 */
export function useProblemDescription(problem: ProblemInput): { description: string; loading: boolean } {
  const localKey = `${LOCAL_PREFIX}${problem.id}`;

  const syncValue = useMemo(() => {
    if (problem.description && problem.description.trim().length > 0) return problem.description;
    try {
      const cached = localStorage.getItem(localKey);
      if (cached) return cached;
    } catch { /* SSR or storage error */ }
    return null;
  }, [localKey, problem.description]);
  const [descriptionState, setDescriptionState] = useState<DescriptionState>({
    problemId: problem.id,
    status: 'idle',
    value: null,
  });
  const fetchedRef = useRef<number | null>(null);
  const currentState = descriptionState.problemId === problem.id
    ? descriptionState
    : { problemId: problem.id, status: 'idle' as const, value: null };
  const needsFetch = syncValue === null && !IS_LOCALHOST;

  useEffect(() => {
    if (!needsFetch || currentState.status === 'loaded') {
      return;
    }
    if (fetchedRef.current === problem.id) return;
    fetchedRef.current = problem.id;
    let cancelled = false;

    fetch('/api/description', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: problem.id,
        title: problem.title,
        difficulty: problem.difficulty,
        tags: problem.topicTags,
      }),
    })
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (cancelled) return;
        const desc = typeof data?.description === 'string' ? data.description : null;
        if (desc) {
          try { localStorage.setItem(localKey, desc); } catch { /* quota */ }
        }
        setDescriptionState({
          problemId: problem.id,
          status: 'loaded',
          value: desc ?? 'Description not available.',
        });
      })
      .catch(() => {
        if (cancelled) return;
        setDescriptionState({
          problemId: problem.id,
          status: 'loaded',
          value: 'Description not available.',
        });
      });

    return () => {
      cancelled = true;
    };
  }, [currentState.status, localKey, needsFetch, problem.difficulty, problem.id, problem.title, problem.topicTags]);

  const description = syncValue
    ?? currentState.value
    ?? (IS_LOCALHOST ? 'Description not available locally. View on LeetCode.' : '');
  const loading = needsFetch && currentState.status !== 'loaded';

  return { description, loading };
}
