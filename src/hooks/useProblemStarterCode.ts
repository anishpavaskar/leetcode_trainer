import { useEffect, useMemo, useRef, useState } from 'react';
import { starterCodes } from '../data/starterCode';

const LOCAL_PREFIX = 'recurse-starter-';
const IS_LOCALHOST = typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

const BASIC_TEMPLATE = `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    // Your code here
};

int main() {
    Solution sol;
    // Test cases here
    return 0;
}`;

interface ProblemInput {
  id: number;
  title: string;
  difficulty: string;
  topicTags: string;
  starterCode?: string;
}

interface StarterCodeState {
  problemId: number;
  status: 'idle' | 'loaded';
  value: string | null;
}

/**
 * Unified hook for starter code.
 *
 * Resolution order:
 * 1. problem.starterCode (if non-empty and has real test cases) → immediate
 * 2. Curated starterCodes map → immediate
 * 3. localStorage cache → immediate
 * 4. API fetch → async, caches to localStorage
 * 5. On localhost without API → basic template
 */
export function useProblemStarterCode(problem: ProblemInput): { code: string; loading: boolean } {
  const localKey = `${LOCAL_PREFIX}${problem.id}`;
  const curatedKey = `lc-${problem.id}`;

  const syncResolution = useMemo(() => {
    // 1. Provided starterCode with real test cases
    if (problem.starterCode && !problem.starterCode.includes('// Add test cases here')) {
      return { code: problem.starterCode, needsFetch: false };
    }

    // 2. Curated map
    const curated = starterCodes[curatedKey] ?? null;
    if (curated && !curated.includes('// Add test cases here')) {
      return { code: curated, needsFetch: false };
    }

    // 3. localStorage cache
    try {
      const cached = localStorage.getItem(localKey);
      if (cached) return { code: cached, needsFetch: false };
    } catch { /* SSR or storage error */ }

    // Need async fetch — return best available for now
    return { code: curated ?? BASIC_TEMPLATE, needsFetch: true };
  }, [curatedKey, localKey, problem.starterCode]);
  const { code: syncCode, needsFetch } = syncResolution;
  const [starterCodeState, setStarterCodeState] = useState<StarterCodeState>({
    problemId: problem.id,
    status: 'idle',
    value: null,
  });
  const fetchedRef = useRef<number | null>(null);
  const currentState = starterCodeState.problemId === problem.id
    ? starterCodeState
    : { problemId: problem.id, status: 'idle' as const, value: null };

  useEffect(() => {
    if (!needsFetch || currentState.status === 'loaded' || IS_LOCALHOST) {
      return;
    }
    if (fetchedRef.current === problem.id) return;
    fetchedRef.current = problem.id;
    let cancelled = false;

    fetch('/api/starter', {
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
        const fetched = data?.code;
        if (fetched) {
          try { localStorage.setItem(localKey, fetched); } catch { /* quota */ }
        }
        setStarterCodeState({
          problemId: problem.id,
          status: 'loaded',
          value: typeof fetched === 'string' ? fetched : null,
        });
      })
      .catch(() => {
        if (cancelled) return;
        setStarterCodeState({
          problemId: problem.id,
          status: 'loaded',
          value: null,
        });
      });

    return () => {
      cancelled = true;
    };
  }, [currentState.status, localKey, needsFetch, problem.difficulty, problem.id, problem.title, problem.topicTags]);

  return {
    code: currentState.value ?? syncCode,
    loading: needsFetch && currentState.status !== 'loaded' && !IS_LOCALHOST,
  };
}

/**
 * Pre-fetch starter code into localStorage without returning it.
 * Call this during ClassifyPhase so the code is cached by the time SolvePhase mounts.
 */
export function prefetchStarterCode(problem: { id: number; title: string; difficulty: string; topicTags: string }): void {
  const localKey = `${LOCAL_PREFIX}${problem.id}`;
  const curatedKey = `lc-${problem.id}`;
  const curated = starterCodes[curatedKey] ?? null;

  // Already have good code
  if (curated && !curated.includes('// Add test cases here')) return;
  try { if (localStorage.getItem(localKey)) return; } catch { /* */ }
  if (IS_LOCALHOST) return;

  fetch('/api/starter', {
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
      if (data?.code) {
        try { localStorage.setItem(localKey, data.code); } catch { /* */ }
      }
    })
    .catch(() => { /* silent */ });
}
