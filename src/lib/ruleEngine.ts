import type { DiagnosisResult, FailureMode, PatternType, ProblemAttempt, Problem } from '../types';

/** Patterns that are conceptually interchangeable for classification purposes */
const INTERCHANGEABLE: [PatternType, PatternType][] = [
  ['BFS', 'DFS'],
  ['DFS', 'Topological Sort'],
];

export function isPatternCorrect(userPattern: PatternType, actualPattern: PatternType): boolean {
  if (userPattern === actualPattern) return true;
  return INTERCHANGEABLE.some(
    ([a, b]) => (userPattern === a && actualPattern === b) || (userPattern === b && actualPattern === a)
  );
}

export interface RuleResult {
  /** If true, skip the API call entirely and use the rule-based diagnosis */
  skipApi: boolean;
  /** Partial diagnosis from rules (always populated) */
  diagnosis: DiagnosisResult;
  /** Suggested max_tokens for the API call (lower = cheaper) */
  maxTokens: number;
  /** Whether to use the short prompt variant */
  shortPrompt: boolean;
}

export function preAnalyze(
  problem: Problem,
  attempt: Omit<ProblemAttempt, 'failureMode' | 'aiDiagnosis'>,
): RuleResult {
  const patternCorrect = isPatternCorrect(attempt.userPattern, problem.pattern);
  const failureMode = inferFailureMode(attempt.result, attempt.stuckAt, attempt.timeSpent, patternCorrect);
  const codeIssues = scanCode(attempt.code);

  const baseDiagnosis: DiagnosisResult = {
    patternCorrect,
    correctPattern: problem.pattern,
    approachAssessment: '',
    codeIssues,
    failureMode,
    lesson: '',
    optimalApproach: problem.optimalApproach,
  };

  // Case 1: Skipped or < 10s spent — no value in API call
  if (attempt.result === 'skipped' || attempt.timeSpent < 10) {
    return {
      skipApi: true,
      diagnosis: {
        ...baseDiagnosis,
        approachAssessment: attempt.result === 'skipped'
          ? 'Problem was skipped. No assessment possible.'
          : 'Insufficient time spent to assess approach.',
        lesson: attempt.result === 'skipped'
          ? 'Skipping problems doesn\'t build pattern recognition. Commit to attempting even if stuck.'
          : 'Spend at least a few minutes reading and understanding the problem before moving on.',
      },
      maxTokens: 0,
      shortPrompt: false,
    };
  }

  // Case 2: Stuck with no code written
  const hasCode = attempt.code.trim().length > 0 &&
    (!attempt.code.includes('class Solution') || attempt.code.split('\n').length > 7);
  if ((attempt.result === 'stuck') && !hasCode) {
    return {
      skipApi: true,
      diagnosis: {
        ...baseDiagnosis,
        approachAssessment: patternCorrect
          ? 'Correctly identified the pattern but couldn\'t translate it to code. The gap is between recognition and implementation.'
          : `Misidentified the pattern as ${attempt.userPattern}. The correct pattern is ${problem.pattern}. Without the right mental model, implementation is impossible.`,
        lesson: patternCorrect
          ? 'Practice converting pattern recognition into concrete steps: data structure choice, loop structure, edge cases.'
          : `Study the ${problem.pattern} pattern. Focus on recognizing the problem characteristics that signal this pattern.`,
      },
      maxTokens: 0,
      shortPrompt: false,
    };
  }

  // Case 3: Solved + Accepted + pattern correct → short prompt, low tokens
  if (attempt.result === 'solved' && attempt.leetcodeResult === 'Accepted' && patternCorrect) {
    return {
      skipApi: false,
      diagnosis: baseDiagnosis,
      maxTokens: 800,
      shortPrompt: true,
    };
  }

  // Default: full API call
  return {
    skipApi: false,
    diagnosis: baseDiagnosis,
    maxTokens: 1500,
    shortPrompt: false,
  };
}

function inferFailureMode(
  result: string,
  stuckAt: string[],
  timeSpent: number,
  patternCorrect: boolean,
): FailureMode {
  if (result === 'solved') return 'CLEAN';
  if (result === 'timed_out') return 'TIME';
  if (!patternCorrect) return 'RECOGNITION';
  if (timeSpent < 10 && result === 'stuck') return 'RECOGNITION';
  if (stuckAt.includes('recognition')) return 'RECOGNITION';
  if (stuckAt.includes('approach')) return 'APPROACH';
  if (stuckAt.includes('implementation')) return 'IMPLEMENTATION';
  if (stuckAt.includes('debugging')) return 'DEBUGGING';
  if (stuckAt.includes('optimization')) return 'OPTIMIZATION';
  return 'APPROACH';
}

function scanCode(code: string): string[] {
  const issues: string[] = [];
  const lines = code.split('\n');

  // Empty solution (just boilerplate)
  const nonBoilerplate = lines.filter(l => {
    const t = l.trim();
    return t && !t.startsWith('#include') && !t.startsWith('using namespace') &&
      t !== 'class Solution {' && t !== 'public:' && t !== '};' && t !== '{' && t !== '}';
  });
  if (nonBoilerplate.length === 0) {
    issues.push('Empty solution — no implementation code written');
    return issues;
  }

  // Missing return statement in non-void function
  if (code.includes('int ') || code.includes('bool ') || code.includes('string ') || code.includes('vector<')) {
    const hasReturn = code.includes('return ');
    if (!hasReturn) {
      issues.push('Missing return statement in non-void function');
    }
  }

  // Variable shadowing (same name in nested scope)
  const varDecls = code.match(/\b(?:int|bool|string|auto|long|double|float|char)\s+(\w+)/g);
  if (varDecls) {
    const names = varDecls.map(d => d.split(/\s+/).pop()!);
    const dupes = names.filter((n, i) => names.indexOf(n) !== i);
    if (dupes.length > 0) {
      issues.push(`Possible variable shadowing: ${[...new Set(dupes)].join(', ')}`);
    }
  }

  // Potential off-by-one: accessing arr[n] or arr[size]
  if (/\[\s*n\s*\]|\[\s*size\s*\]|\[\s*len\s*\]/.test(code)) {
    issues.push('Potential off-by-one: accessing array at index n/size/len (should be n-1?)');
  }

  return issues;
}
