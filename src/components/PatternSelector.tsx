import type { PatternType } from '../types';

const PATTERNS: PatternType[] = [
  "Two Pointers",
  "Sliding Window",
  "Binary Search",
  "BFS",
  "DFS",
  "Topological Sort",
  "Dynamic Programming",
  "Greedy",
  "Hashmap",
  "Heap",
  "Monotonic Stack",
  "Trie",
  "Union Find",
  "Backtracking",
  "Interval",
  "Prefix Sum",
  "Bit Manipulation",
];

interface PatternSelectorProps {
  selected: PatternType | null;
  onSelect: (pattern: PatternType) => void;
}

export default function PatternSelector({ selected, onSelect }: PatternSelectorProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {PATTERNS.map(pattern => (
        <button
          key={pattern}
          onClick={() => onSelect(pattern)}
          className={`px-3.5 py-2 text-sm rounded-md transition-all duration-150 cursor-pointer ${
            selected === pattern
              ? 'bg-accent-subtle border border-accent text-accent font-medium'
              : 'border border-white/[0.15] text-text-secondary hover:border-white/20 hover:text-text-primary'
          }`}
        >
          {pattern}
        </button>
      ))}
    </div>
  );
}
