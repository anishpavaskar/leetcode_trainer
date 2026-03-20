import type { PatternType } from '../types';

const TAG_TO_PATTERN: Record<string, PatternType> = {
  'Two Pointers': 'Two Pointers',
  'Sliding Window': 'Sliding Window',
  'Binary Search': 'Binary Search',
  'Breadth-First Search': 'BFS',
  'Depth-First Search': 'DFS',
  'Topological Sort': 'Topological Sort',
  'Dynamic Programming': 'Dynamic Programming',
  'Greedy': 'Greedy',
  'Hash Table': 'Hashmap',
  'Heap (Priority Queue)': 'Heap',
  'Monotonic Stack': 'Monotonic Stack',
  'Trie': 'Trie',
  'Union Find': 'Union Find',
  'Backtracking': 'Backtracking',
  'Prefix Sum': 'Prefix Sum',
  'Bit Manipulation': 'Bit Manipulation',
};

/**
 * Infer the most relevant PatternType from a problem's LeetCode tags.
 * Takes the first tag that maps to a known pattern.
 * Falls back to 'Hashmap' when no tag matches.
 */
export function inferPatternFromTags(tags: string[]): PatternType {
  for (const tag of tags) {
    const pattern = TAG_TO_PATTERN[tag];
    if (pattern) return pattern;
  }
  return 'Hashmap';
}
