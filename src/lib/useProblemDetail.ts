import { useState, useEffect } from 'react';
import type { LeetCodeDetail } from '../types';
import { fetchProblemDetail } from './leetcode';

interface UseProblemDetailResult {
  detail: LeetCodeDetail | null;
  loading: boolean;
  error: string | null;
}

export function useProblemDetail(slug: string): UseProblemDetailResult {
  const [detail, setDetail] = useState<LeetCodeDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setDetail(null);

    fetchProblemDetail(slug)
      .then(d => {
        if (!cancelled) {
          setDetail(d);
          setLoading(false);
        }
      })
      .catch(err => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to fetch problem');
          setLoading(false);
        }
      });

    return () => { cancelled = true; };
  }, [slug]);

  return { detail, loading, error };
}
