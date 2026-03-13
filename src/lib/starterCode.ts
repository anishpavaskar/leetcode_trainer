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
  // 1. Hardcoded curated starter code
  const curatedKey = `lc-${problem.id}`;
  if (starterCodes[curatedKey]) {
    return starterCodes[curatedKey];
  }

  // 2. localStorage cache
  const localKey = `${LOCAL_PREFIX}${problem.id}`;
  const cached = localStorage.getItem(localKey);
  if (cached) {
    return cached;
  }

  // 3. Fetch from API in background
  if (onUpgrade) {
    fetchStarterCode(problem)
      .then(code => {
        if (code) {
          localStorage.setItem(localKey, code);
          onUpgrade(code);
        }
      })
      .catch(() => {
        // Silently fail — user still has the basic template
      });
  }

  // 4. Return basic template immediately
  return BASIC_TEMPLATE;
}

async function fetchStarterCode(problem: ProblemMeta): Promise<string | null> {
  try {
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

    if (!res.ok) return null;

    const data = await res.json();
    return data.code || null;
  } catch {
    return null;
  }
}
