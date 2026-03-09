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
];

interface PatternSelectorProps {
  selected: PatternType | null;
  onSelect: (pattern: PatternType) => void;
}

export default function PatternSelector({ selected, onSelect }: PatternSelectorProps) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {PATTERNS.map(pattern => (
        <button
          key={pattern}
          onClick={() => onSelect(pattern)}
          className={`px-3 py-2 text-sm font-mono border transition-colors cursor-pointer ${
            selected === pattern
              ? 'bg-accent text-black border-accent font-bold'
              : 'bg-surface border-border text-text-secondary hover:border-accent hover:text-text-primary'
          }`}
        >
          {pattern}
        </button>
      ))}
    </div>
  );
}
