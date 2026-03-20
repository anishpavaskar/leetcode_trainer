import { starterCodes } from '../data/starterCode';

const LOCAL_PREFIX = 'recurse-starter-';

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

interface ProblemMeta {
  id: number;          // LC number
  title: string;
  difficulty: string;
  tags: string;        // pipe-separated or comma-separated
}

/**
 * Get starter code for a problem. Resolution order:
 * 1. Hardcoded starterCodes map (curated problems)
 * 2. localStorage cache
 * 3. API fetch (Supabase cache → Claude generation)
 * 4. Basic fallback template
 *
 * Returns immediately with best available code.
 * If async fetch upgrades it, calls onUpgrade with new code.
 */
export function getStarterCode(
  problem: ProblemMeta,
  onUpgrade?: (code: string) => void,
): string {
  const localKey = `${LOCAL_PREFIX}${problem.id}`;
  const curatedKey = `lc-${problem.id}`;
  const curated = starterCodes[curatedKey] ?? null;
  const isBareTemplate = curated?.includes('// Add test cases here');

  // 1. Fully curated starter code (has real test cases)
  if (curated && !isBareTemplate) {
    if (import.meta.env.DEV) console.log('[starterCode] Using curated code for', curatedKey);
    return curated;
  }

  // 2. localStorage cache (from a previous API fetch)
  const cached = localStorage.getItem(localKey);
  if (cached) {
    if (import.meta.env.DEV) console.log('[starterCode] Using localStorage cache for', problem.id);
    return cached;
  }

  // 3. Fetch from API in background — upgrade bare templates or generate from scratch
  const immediate = curated ?? BASIC_TEMPLATE;
  if (import.meta.env.DEV) console.log('[starterCode] Will fetch from API for', problem.id, '| bare:', isBareTemplate, '| onUpgrade:', !!onUpgrade);
  if (onUpgrade) {
    fetchStarterCode(problem)
      .then(code => {
        if (code) {
          localStorage.setItem(localKey, code);
          onUpgrade(code);
        }
      })
      .catch(() => {
        // Silently fail — user still has the immediate template
      });
  }

  // 4. Return best available code immediately
  return immediate;
}

async function fetchStarterCode(problem: ProblemMeta): Promise<string | null> {
  try {
    if (import.meta.env.DEV) console.log('[starterCode] Fetching from /api/starter for problem', problem.id, problem.title);
    const res = await fetch('/api/starter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: problem.id,
        title: problem.title,
        difficulty: problem.difficulty,
        tags: problem.tags,
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      if (import.meta.env.DEV) console.warn('[starterCode] API returned', res.status, text);
      return null;
    }

    const data = await res.json();
    if (import.meta.env.DEV) console.log('[starterCode] Got response, cached:', data.cached, 'code length:', data.code?.length);
    return data.code || null;
  } catch (err) {
    if (import.meta.env.DEV) console.error('[starterCode] Fetch failed:', err);
    return null;
  }
}
