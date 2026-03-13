import { useState, useEffect, useRef } from 'react';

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

  // Resolve synchronous value
  const resolveSync = (): string | null => {
    if (problem.description && problem.description.trim().length > 0) return problem.description;
    try {
      const cached = localStorage.getItem(localKey);
      if (cached) return cached;
    } catch { /* SSR or storage error */ }
    return null;
  };

  const syncValue = resolveSync();
  const [description, setDescription] = useState<string>(syncValue ?? '');
  const [loading, setLoading] = useState(syncValue === null);
  const fetchedRef = useRef(false);

  useEffect(() => {
    // Already have it
    if (syncValue !== null) {
      setDescription(syncValue);
      setLoading(false);
      return;
    }

    // Avoid double-fetch in StrictMode
    if (fetchedRef.current) return;
    fetchedRef.current = true;

    // On localhost, skip API call
    if (IS_LOCALHOST) {
      setDescription('Description not available locally. View on LeetCode.');
      setLoading(false);
      return;
    }

    // Fetch from API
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
        const desc = data?.description;
        if (desc) {
          try { localStorage.setItem(localKey, desc); } catch { /* quota */ }
          setDescription(desc);
        } else {
          setDescription('Description not available.');
        }
      })
      .catch(() => {
        setDescription('Description not available.');
      })
      .finally(() => setLoading(false));
  }, [problem.id]); // eslint-disable-line react-hooks/exhaustive-deps

  return { description, loading };
}
