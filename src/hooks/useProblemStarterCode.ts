import { useState, useEffect, useRef } from 'react';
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

  const resolveSync = (): { code: string; needsFetch: boolean } => {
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
  };

  const { code: syncCode, needsFetch } = resolveSync();
  const [code, setCode] = useState(syncCode);
  const [loading, setLoading] = useState(needsFetch);
  const fetchedRef = useRef(false);
  const userEditedRef = useRef(false);

  // Track if user has edited (set by the consumer via returned code)
  // We expose a stable initial code — if the fetch upgrades it, we only
  // apply if the code hasn't been edited
  useEffect(() => {
    if (!needsFetch) {
      setLoading(false);
      return;
    }

    if (fetchedRef.current) return;
    fetchedRef.current = true;

    // On localhost, skip API
    if (IS_LOCALHOST) {
      setLoading(false);
      return;
    }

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
        const fetched = data?.code;
        if (fetched) {
          try { localStorage.setItem(localKey, fetched); } catch { /* quota */ }
          if (!userEditedRef.current) {
            setCode(fetched);
          }
        }
      })
      .catch(() => { /* silent — user still has template */ })
      .finally(() => setLoading(false));
  }, [problem.id]); // eslint-disable-line react-hooks/exhaustive-deps

  return { code, loading };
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
