import type { ScratchpadMetrics } from '../types';

const EXAMPLE_PATTERNS = /\b(input|output|example|=>|->|result)\b/i;
const PSEUDOCODE_PATTERNS = /\b(if|else|for|while|return|loop|iterate|traverse|push|pop|enqueue|dequeue)\b/i;
const COMPLEXITY_PATTERNS = /\b(O\(|time|space|complexity|linear|quadratic|log\s*n|constant)\b/i;

export function computeScratchpadMetrics(
  text: string,
  firstEditTimestamp: number,
  lastEditTimestamp: number
): ScratchpadMetrics {
  const lines = text.split('\n');
  return {
    totalCharsTyped: text.length,
    lineCount: lines.length,
    containsExamples: EXAMPLE_PATTERNS.test(text),
    containsPseudocode: PSEUDOCODE_PATTERNS.test(text),
    containsComplexity: COMPLEXITY_PATTERNS.test(text),
    firstEditTimestamp,
    lastEditTimestamp,
  };
}

export function formatMetricsForPrompt(m: ScratchpadMetrics): string {
  return `SCRATCHPAD: ${m.lineCount} lines. Examples: ${m.containsExamples ? 'yes' : 'no'}. Pseudocode: ${m.containsPseudocode ? 'yes' : 'no'}. Complexity analysis: ${m.containsComplexity ? 'yes' : 'no'}.`;
}
