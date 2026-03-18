/**
 * ═══════════════════════════════════════════════════════════════════
 *  RECURSE — Confusion Matrix & Thinking Trace
 * ═══════════════════════════════════════════════════════════════════
 *
 *  Two systems:
 *
 *  1. CONFUSION MATRIX — pattern recognition accuracy map.
 *     Shows what you guessed vs what it actually was.
 *     "You call Heap problems Greedy 100% of the time."
 *
 *  2. THINKING TRACE — reconstructs HOW you approached each problem
 *     from scratchpad, timing, stuckAt, and failure mode signals.
 *     "You skipped planning, jumped to code, hit a wall at implementation."
 *
 * ═══════════════════════════════════════════════════════════════════
 */

import type {
  RecurseExport,
  RecurseProblem,
  FailureMode as EloFailureMode,
  Result,
} from './elo_advanced';
import type { Session, ProblemAttempt } from '../types';

// ─── Types ──────────────────────────────────────────────────────

export type Pattern =
  | 'Array'
  | 'Backtracking'
  | 'BFS'
  | 'Binary Search'
  | 'Bit Manipulation'
  | 'DFS'
  | 'Dynamic Programming'
  | 'Graph'
  | 'Greedy'
  | 'Hashmap'
  | 'Heap'
  | 'Interval'
  | 'Linked List'
  | 'Math'
  | 'Monotonic Stack'
  | 'Prefix Sum'
  | 'Sliding Window'
  | 'Stack'
  | 'Trie'
  | 'Two Pointers'
  | 'Union Find'
  | string;

/** Single cell in the confusion matrix */
export interface ConfusionCell {
  count: number;
  problems: {
    problemId: string;
    title: string;
    result: Result;
    timeSpent: number;
  }[];
}

/** Full confusion matrix result */
export interface ConfusionMatrix {
  /** matrix[guessed][actual] = ConfusionCell */
  matrix: Record<string, Record<string, ConfusionCell>>;

  /** All unique patterns seen (union of guessed + actual) */
  allPatterns: string[];

  /** Overall accuracy */
  accuracy: number;
  correct: number;
  total: number;

  /** Per-pattern precision/recall */
  patternStats: PatternStat[];

  /** Most confused pairs, sorted by frequency */
  topConfusions: Confusion[];

  /** Patterns you never misidentify */
  strongPatterns: string[];

  /** Patterns you consistently get wrong */
  blindSpots: BlindSpot[];
}

export interface PatternStat {
  pattern: string;
  /** How often you guess this pattern and it's correct */
  precision: number;
  /** How often this pattern appears and you identify it */
  recall: number;
  /** Times you guessed this pattern */
  guessedCount: number;
  /** Times this was the actual pattern */
  actualCount: number;
  /** Times you got it right */
  correctCount: number;
}

export interface Confusion {
  guessed: string;
  actual: string;
  count: number;
  problems: string[];
}

export interface BlindSpot {
  actual: string;
  youGuessed: Record<string, number>;
  missRate: number;
  totalSeen: number;
}

// ─── Thinking Trace Types ───────────────────────────────────────

export type ThinkingPhase =
  | 'READ'          // reading/understanding the problem
  | 'PLAN'          // scratchpad planning, pseudocode, examples
  | 'RECOGNIZE'     // pattern identification
  | 'CODE'          // writing the solution
  | 'DEBUG'         // fixing bugs
  | 'STUCK'         // hit a wall
  | 'BAIL';         // gave up / skipped

export interface ThinkingStep {
  phase: ThinkingPhase;
  description: string;
  signal: string;              // what data point tells us this
  durationEstimate?: string;   // rough time bucket
  quality?: 'strong' | 'weak' | 'neutral';
}

export interface ThinkingTrace {
  problemId: string;
  title: string;
  result: Result;
  totalTime: number;
  elo: number | null;

  /** Reconstructed sequence of thinking phases */
  steps: ThinkingStep[];

  /** One-line summary of what happened */
  summary: string;

  /** The critical failure point, if any */
  failurePoint: ThinkingStep | null;

  /** Scratchpad analysis */
  scratchpad: {
    used: boolean;
    charsTyped: number;
    lineCount: number;
    hadPseudocode: boolean;
    hadExamples: boolean;
    thinkingTime: number | null;   // ms between first and last scratchpad edit
  };

  /** Pattern recognition analysis */
  recognition: {
    guessed: string;
    actual: string;
    correct: boolean;
    /** Did they get close? (e.g. Two Pointers vs Sliding Window) */
    closeEnough: boolean;
  };

  /** Behavioral signals */
  signals: {
    rushedStart: boolean;          // very little scratchpad + fast first code
    noPlanning: boolean;           // zero scratchpad usage
    correctButSlow: boolean;       // solved but took > 3x expected time
    patternGuessWasClose: boolean; // related pattern family
    stuckEarlyBailedLate: boolean; // stuck at approach but kept grinding
    cleanExecution: boolean;       // no stuckAt, clean failure mode
  };
}

export interface ThinkingTraceAnalysis {
  traces: ThinkingTrace[];

  /** Aggregate signals across all attempts */
  aggregate: {
    planningRate: number;          // % of attempts with scratchpad usage
    pseudocodeRate: number;        // % that wrote pseudocode
    exampleRate: number;           // % that traced examples
    avgScratchpadChars: number;
    rushRate: number;              // % that started coding with no planning
    patternAccuracy: number;
    closeAccuracy: number;         // including "close enough" matches
  };

  /** "You tend to..." behavioral summary */
  behavioralProfile: string[];
}

// ─── Pattern families (for "close enough" matching) ─────────────

const PATTERN_FAMILIES: Record<string, string[]> = {
  'traversal': ['BFS', 'DFS', 'Graph'],
  'sliding':   ['Sliding Window', 'Two Pointers'],
  'dp':        ['Dynamic Programming', 'Backtracking', 'Greedy'],
  'stack':     ['Stack', 'Monotonic Stack'],
  'hash':      ['Hashmap', 'Prefix Sum', 'Array'],
  'heap':      ['Heap', 'Binary Search'],
  'tree':      ['Trie'],
  'interval':  ['Interval', 'Greedy', 'Sliding Window'],
};

function getFamily(pattern: string): string | null {
  for (const [family, members] of Object.entries(PATTERN_FAMILIES)) {
    if (members.includes(pattern)) return family;
  }
  return null;
}

function isCloseEnough(guessed: string, actual: string): boolean {
  if (guessed === actual) return true;
  const gFamily = getFamily(guessed);
  const aFamily = getFamily(actual);
  return gFamily !== null && gFamily === aFamily;
}

// ─── Confusion Matrix Builder ───────────────────────────────────

export function buildConfusionMatrix(exportData: RecurseExport): ConfusionMatrix {
  const matrix: Record<string, Record<string, ConfusionCell>> = {};
  const allPatternsSet = new Set<string>();
  let correct = 0;
  let total = 0;

  // Flatten all problems
  const problems: RecurseProblem[] = [];
  for (const session of exportData.sessions || []) {
    for (const p of session.problems || []) {
      if (p.userPattern && p.actualPattern) {
        problems.push(p);
      }
    }
  }

  // Build matrix
  for (const p of problems) {
    const guessed = p.userPattern;
    const actual = p.actualPattern;
    allPatternsSet.add(guessed);
    allPatternsSet.add(actual);

    if (!matrix[guessed]) matrix[guessed] = {};
    if (!matrix[guessed][actual]) {
      matrix[guessed][actual] = { count: 0, problems: [] };
    }

    matrix[guessed][actual].count++;
    matrix[guessed][actual].problems.push({
      problemId: p.problemId,
      title: p.title,
      result: p.result,
      timeSpent: p.timeSpent,
    });

    const isCorrect = p.aiDiagnosis?.patternCorrect ??
      (guessed.toLowerCase() === actual.toLowerCase());
    if (isCorrect) correct++;
    total++;
  }

  const allPatterns = [...allPatternsSet].sort();

  // Per-pattern stats
  const patternStats: PatternStat[] = allPatterns.map(pattern => {
    let guessedCount = 0;
    let actualCount = 0;
    let correctCount = 0;

    for (const p of problems) {
      const isCorrect = p.aiDiagnosis?.patternCorrect ??
        (p.userPattern.toLowerCase() === p.actualPattern.toLowerCase());

      if (p.userPattern === pattern) {
        guessedCount++;
        if (isCorrect) correctCount++;
      }
      if (p.actualPattern === pattern) {
        actualCount++;
      }
    }

    return {
      pattern,
      precision: guessedCount > 0 ? correctCount / guessedCount : 0,
      recall: actualCount > 0
        ? problems.filter(p =>
            p.actualPattern === pattern &&
            (p.aiDiagnosis?.patternCorrect ??
              p.userPattern.toLowerCase() === p.actualPattern.toLowerCase())
          ).length / actualCount
        : 0,
      guessedCount,
      actualCount,
      correctCount,
    };
  });

  // Top confusions (off-diagonal)
  const confusions: Confusion[] = [];
  for (const [guessed, actuals] of Object.entries(matrix)) {
    for (const [actual, cell] of Object.entries(actuals)) {
      // Check if this is a genuine misclassification
      const isMiss = cell.problems.some(p => {
        const prob = problems.find(pp => pp.problemId === p.problemId);
        return prob && !(prob.aiDiagnosis?.patternCorrect ??
          (guessed.toLowerCase() === actual.toLowerCase()));
      });

      if (isMiss && guessed !== actual) {
        confusions.push({
          guessed,
          actual,
          count: cell.count,
          problems: cell.problems.map(p => p.title),
        });
      }
    }
  }
  confusions.sort((a, b) => b.count - a.count);

  // Strong patterns (100% recall)
  const strongPatterns = patternStats
    .filter(s => s.actualCount >= 2 && s.recall === 1)
    .map(s => s.pattern);

  // Blind spots (patterns you consistently miss)
  const blindSpots: BlindSpot[] = [];
  for (const pattern of allPatterns) {
    const appearances = problems.filter(p => p.actualPattern === pattern);
    if (appearances.length < 2) continue;

    const misses = appearances.filter(p =>
      !(p.aiDiagnosis?.patternCorrect ??
        (p.userPattern.toLowerCase() === p.actualPattern.toLowerCase()))
    );

    if (misses.length > 0) {
      const youGuessed: Record<string, number> = {};
      for (const m of misses) {
        youGuessed[m.userPattern] = (youGuessed[m.userPattern] || 0) + 1;
      }
      blindSpots.push({
        actual: pattern,
        youGuessed,
        missRate: misses.length / appearances.length,
        totalSeen: appearances.length,
      });
    }
  }
  blindSpots.sort((a, b) => b.missRate - a.missRate);

  return {
    matrix,
    allPatterns,
    accuracy: total > 0 ? correct / total : 0,
    correct,
    total,
    patternStats,
    topConfusions: confusions,
    strongPatterns,
    blindSpots,
  };
}

// ─── Thinking Trace Builder ─────────────────────────────────────

function buildSingleTrace(
  problem: RecurseProblem,
  problemElo: number | null
): ThinkingTrace {
  const sm = problem.scratchpadMetrics;
  const diag = problem.aiDiagnosis;
  const patternCorrect = diag?.patternCorrect ?? 
    (problem.userPattern.toLowerCase() === problem.actualPattern.toLowerCase());
  const closeEnough = isCloseEnough(problem.userPattern, problem.actualPattern);

  // ── Scratchpad analysis ──
  const scratchpad = {
    used: (sm?.totalCharsTyped ?? 0) > 0,
    charsTyped: sm?.totalCharsTyped ?? 0,
    lineCount: sm?.lineCount ?? 0,
    hadPseudocode: sm?.containsPseudocode ?? false,
    hadExamples: sm?.containsExamples ?? false,
    thinkingTime: (sm?.firstEditTimestamp && sm?.lastEditTimestamp)
      ? sm.lastEditTimestamp - sm.firstEditTimestamp
      : null,
  };

  // ── Behavioral signals ──
  const signals = {
    rushedStart: !scratchpad.used && problem.timeSpent < 5,
    noPlanning: !scratchpad.used,
    correctButSlow: problem.result === 'solved' && problem.timeSpent > 2700, // 45min in seconds (3x Easy expected time)
    patternGuessWasClose: !patternCorrect && closeEnough,
    stuckEarlyBailedLate: problem.stuckAt.includes('approach') && problem.timeSpent > 30,
    cleanExecution: problem.stuckAt.length === 0 &&
      (problem.failureMode === 'CLEAN' || problem.failureMode === 'ALMOST_CLEAN'),
  };

  // ── Reconstruct thinking steps ──
  const steps: ThinkingStep[] = [];

  // Step 1: READ
  steps.push({
    phase: 'READ',
    description: 'Read the problem statement',
    signal: 'implicit — every attempt starts here',
    quality: 'neutral',
  });

  // Step 2: PLAN (or skip)
  if (scratchpad.used) {
    const planQuality = scratchpad.hadPseudocode
      ? 'strong'
      : scratchpad.lineCount > 5
        ? 'strong'
        : 'weak';

    let planDesc = `Used scratchpad (${scratchpad.charsTyped} chars, ${scratchpad.lineCount} lines)`;
    if (scratchpad.hadPseudocode) planDesc += ' — wrote pseudocode';
    if (scratchpad.hadExamples) planDesc += ' — traced examples';

    steps.push({
      phase: 'PLAN',
      description: planDesc,
      signal: `scratchpadMetrics: ${scratchpad.charsTyped}ch / ${scratchpad.lineCount}ln`,
      quality: planQuality,
    });
  } else {
    steps.push({
      phase: 'PLAN',
      description: 'Skipped planning — went straight to code',
      signal: 'scratchpadMetrics: 0 chars typed',
      quality: 'weak',
    });
  }

  // Step 3: RECOGNIZE
  if (patternCorrect) {
    steps.push({
      phase: 'RECOGNIZE',
      description: `Correctly identified pattern: ${problem.actualPattern}`,
      signal: `userPattern="${problem.userPattern}" matches actualPattern="${problem.actualPattern}"`,
      quality: 'strong',
    });
  } else if (closeEnough) {
    steps.push({
      phase: 'RECOGNIZE',
      description: `Close but not exact — guessed ${problem.userPattern}, was ${problem.actualPattern}`,
      signal: `Same family (${getFamily(problem.userPattern) || '?'}), different technique`,
      quality: 'neutral',
    });
  } else {
    steps.push({
      phase: 'RECOGNIZE',
      description: `Misidentified pattern — guessed ${problem.userPattern}, was actually ${problem.actualPattern}`,
      signal: `userPattern="${problem.userPattern}" ≠ actualPattern="${problem.actualPattern}"`,
      quality: 'weak',
    });
  }

  // Step 4+: CODE / DEBUG / STUCK based on what happened
  if (problem.stuckAt.includes('approach')) {
    steps.push({
      phase: 'STUCK',
      description: 'Got stuck at the approach level — couldn\'t figure out how to solve it',
      signal: 'stuckAt includes "approach"',
      quality: 'weak',
    });
  }

  if (problem.result === 'solved' || problem.result === 'partial') {
    const codeLen = problem.code?.length ?? 0;
    steps.push({
      phase: 'CODE',
      description: `Wrote solution (${codeLen} chars)`,
      signal: `result="${problem.result}", code length=${codeLen}`,
      quality: problem.result === 'solved' ? 'strong' : 'neutral',
    });
  }

  if (problem.stuckAt.includes('implementation')) {
    steps.push({
      phase: 'STUCK',
      description: 'Had the right idea but got stuck implementing it',
      signal: 'stuckAt includes "implementation"',
      quality: 'weak',
    });
  }

  if (problem.stuckAt.includes('debugging')) {
    steps.push({
      phase: 'DEBUG',
      description: 'Got a solution working but spent time debugging',
      signal: 'stuckAt includes "debugging"',
      quality: 'neutral',
    });
  }

  if (problem.failureMode === 'DEBUGGING' || problem.failureMode === 'LOGIC_BUG_MASKED') {
    steps.push({
      phase: 'DEBUG',
      description: problem.failureMode === 'LOGIC_BUG_MASKED'
        ? 'Solution passed but has a masked logic bug'
        : 'Spent significant time debugging',
      signal: `failureMode="${problem.failureMode}"`,
      quality: 'weak',
    });
  }

  if (problem.result === 'skipped') {
    steps.push({
      phase: 'BAIL',
      description: problem.timeSpent <= 5
        ? 'Bailed quickly — didn\'t even try'
        : 'Gave up after attempting',
      signal: `result="skipped", timeSpent=${problem.timeSpent}min`,
      quality: 'weak',
    });
  } else if (problem.result === 'stuck') {
    steps.push({
      phase: 'STUCK',
      description: 'Could not solve the problem',
      signal: `result="stuck", timeSpent=${problem.timeSpent}min`,
      quality: 'weak',
    });
  }

  // ── Summary ──
  const summary = buildSummary(problem, patternCorrect, signals, scratchpad);

  // ── Failure point ──
  const failurePoint = steps.filter(s => s.quality === 'weak').at(-1) ?? null;

  return {
    problemId: problem.problemId,
    title: problem.title,
    result: problem.result,
    totalTime: problem.timeSpent,
    elo: problemElo,
    steps,
    summary,
    failurePoint,
    scratchpad,
    recognition: {
      guessed: problem.userPattern,
      actual: problem.actualPattern,
      correct: patternCorrect,
      closeEnough,
    },
    signals,
  };
}

function buildSummary(
  problem: RecurseProblem,
  patternCorrect: boolean,
  signals: ThinkingTrace['signals'],
  scratchpad: ThinkingTrace['scratchpad']
): string {
  const parts: string[] = [];

  // Planning
  if (signals.noPlanning) {
    parts.push('No planning phase');
  } else if (scratchpad.hadPseudocode) {
    parts.push('Planned with pseudocode');
  } else {
    parts.push('Light scratchpad use');
  }

  // Recognition
  if (!patternCorrect) {
    parts.push(`misidentified as ${problem.userPattern} (was ${problem.actualPattern})`);
  } else {
    parts.push(`correctly identified ${problem.actualPattern}`);
  }

  // Outcome
  if (problem.result === 'solved' && problem.failureMode === 'CLEAN') {
    parts.push('clean solve');
  } else if (problem.result === 'solved') {
    parts.push(`solved with ${problem.failureMode?.toLowerCase()} issues`);
  } else if (problem.result === 'partial') {
    parts.push('partial progress');
  } else if (problem.result === 'skipped' && problem.timeSpent <= 5) {
    parts.push('instant bail');
  } else {
    parts.push(problem.result);
  }

  return parts.join(' → ');
}

// ─── Full Thinking Trace Analysis ───────────────────────────────

export function buildThinkingTraces(
  exportData: RecurseExport,
  eloLookup?: Map<number, { elo: number }> | null
): ThinkingTraceAnalysis {
  const traces: ThinkingTrace[] = [];

  for (const session of exportData.sessions || []) {
    for (const problem of session.problems || []) {
      if (!problem.userPattern || !problem.actualPattern) continue;

      // Resolve ELO
      let elo: number | null = null;
      if (eloLookup) {
        const match = String(problem.problemId).match(/(\d+)/);
        if (match) {
          const entry = eloLookup.get(parseInt(match[1]));
          if (entry) elo = entry.elo;
        }
      }

      traces.push(buildSingleTrace(problem, elo));
    }
  }

  // ── Aggregate stats ──
  const total = traces.length;
  const withScratchpad = traces.filter(t => t.scratchpad.used).length;
  const withPseudocode = traces.filter(t => t.scratchpad.hadPseudocode).length;
  const withExamples = traces.filter(t => t.scratchpad.hadExamples).length;
  const rushed = traces.filter(t => t.signals.rushedStart).length;
  const patternOk = traces.filter(t => t.recognition.correct).length;
  const closeOk = traces.filter(t => t.recognition.correct || t.recognition.closeEnough).length;
  const avgChars = total > 0
    ? traces.reduce((sum, t) => sum + t.scratchpad.charsTyped, 0) / total
    : 0;

  // ── Behavioral profile ──
  const profile: string[] = [];

  if (withScratchpad / total < 0.4) {
    profile.push('You skip planning on most problems — this is your biggest process leak');
  } else if (withScratchpad / total > 0.7) {
    profile.push('You consistently plan before coding — strong habit');
  }

  if (withPseudocode / total < 0.2) {
    profile.push('You rarely write pseudocode — your approach is intuition-first, which works until it doesn\'t');
  }

  if (withExamples / total < 0.1) {
    profile.push('You almost never trace examples on scratchpad — this catches edge cases early');
  }

  if (rushed / total > 0.3) {
    profile.push('You frequently rush into problems with no planning and minimal time — skipping diagnosis');
  }

  const recognitionRate = patternOk / total;
  if (recognitionRate < 0.5) {
    profile.push(`Pattern recognition is your bottleneck (${Math.round(recognitionRate * 100)}% accuracy)`);
  } else if (recognitionRate < 0.75) {
    profile.push(`Pattern recognition is inconsistent (${Math.round(recognitionRate * 100)}%) — you know the patterns but misapply them under pressure`);
  } else {
    profile.push(`Strong pattern recognition (${Math.round(recognitionRate * 100)}%)`);
  }

  const closeButNotExact = traces.filter(t =>
    !t.recognition.correct && t.recognition.closeEnough
  ).length;
  if (closeButNotExact > 2) {
    profile.push(`You often guess the right family but wrong technique (${closeButNotExact} times) — you see the shape but miss the specific tool`);
  }

  const solvedNoPlanning = traces.filter(t =>
    t.signals.noPlanning && t.result === 'solved'
  ).length;
  const failedNoPlanning = traces.filter(t =>
    t.signals.noPlanning && t.result !== 'solved'
  ).length;
  if (solvedNoPlanning > 0 && failedNoPlanning > 0) {
    profile.push(
      `Without planning: ${solvedNoPlanning} solved, ${failedNoPlanning} failed — ` +
      `planning isn't optional for you, it's where the variance comes from`
    );
  }

  return {
    traces,
    aggregate: {
      planningRate: total > 0 ? Math.round((withScratchpad / total) * 100) : 0,
      pseudocodeRate: total > 0 ? Math.round((withPseudocode / total) * 100) : 0,
      exampleRate: total > 0 ? Math.round((withExamples / total) * 100) : 0,
      avgScratchpadChars: Math.round(avgChars),
      rushRate: total > 0 ? Math.round((rushed / total) * 100) : 0,
      patternAccuracy: total > 0 ? Math.round((patternOk / total) * 100) : 0,
      closeAccuracy: total > 0 ? Math.round((closeOk / total) * 100) : 0,
    },
    behavioralProfile: profile,
  };
}

// ─── Combined one-shot ──────────────────────────────────────────

export interface FullDiagnostic {
  confusion: ConfusionMatrix;
  thinking: ThinkingTraceAnalysis;
}

export function analyzeRecurseDiagnostics(
  exportData: RecurseExport,
  eloLookup?: Map<number, { elo: number }> | null
): FullDiagnostic {
  return {
    confusion: buildConfusionMatrix(exportData),
    thinking: buildThinkingTraces(exportData, eloLookup),
  };
}

// ─── Adapter: App types → RecurseExport ──────────────────────────

function adaptResult(r: ProblemAttempt['result']): Result {
  return r === 'timed_out' ? 'stuck' : r;
}

function adaptAttempt(a: ProblemAttempt): RecurseProblem {
  return {
    problemId: a.problemId,
    title: a.title,
    actualPattern: a.actualPattern,
    userPattern: a.userPattern,
    userApproach: a.userApproach,
    expectedTimeComplexity: a.expectedTimeComplexity,
    expectedSpaceComplexity: a.expectedSpaceComplexity,
    timeSpent: a.timeSpent,
    result: adaptResult(a.result),
    stuckAt: a.stuckAt as string[],
    leetcodeResult: a.leetcodeResult,
    code: a.code,
    scratchNotes: a.scratchNotes,
    scratchpadMetrics: a.scratchpadMetrics ? {
      totalCharsTyped: a.scratchpadMetrics.totalCharsTyped,
      lineCount: a.scratchpadMetrics.lineCount,
      containsExamples: a.scratchpadMetrics.containsExamples,
      containsPseudocode: a.scratchpadMetrics.containsPseudocode,
      containsComplexity: a.scratchpadMetrics.containsComplexity,
      firstEditTimestamp: a.scratchpadMetrics.firstEditTimestamp,
      lastEditTimestamp: a.scratchpadMetrics.lastEditTimestamp,
    } : undefined,
    failureMode: a.failureMode as EloFailureMode,
    aiDiagnosis: a.aiDiagnosis ? {
      patternCorrect: a.aiDiagnosis.patternCorrect,
      correctPattern: a.aiDiagnosis.correctPattern,
      approachAssessment: a.aiDiagnosis.approachAssessment,
      codeIssues: a.aiDiagnosis.codeIssues,
      failureMode: a.aiDiagnosis.failureMode as EloFailureMode,
      lesson: a.aiDiagnosis.lesson,
      optimalApproach: a.aiDiagnosis.optimalApproach,
    } : null,
    tutorMessages: a.tutorMessages,
    tutorTranscript: a.tutorTranscript,
  };
}

/** Convert app Session[] into the RecurseExport format for analysis */
export function sessionsToExport(sessions: Session[]): RecurseExport {
  return {
    sessions: sessions.map(s => ({
      sessionId: s.sessionId,
      date: s.date,
      problems: s.problems.map(adaptAttempt),
    })),
    profile: {
      primaryBottleneck: '',
      evidence: '',
      patternWeaknesses: [],
      improvementAreas: '',
      trajectory: '',
      trajectoryDetail: '',
      confidence: '',
      nextAction: '',
      problemCount: sessions.flatMap(s => s.problems).length,
      updatedAt: new Date().toISOString(),
    },
    exportedAt: new Date().toISOString(),
  };
}

/** One-shot: analyze app sessions directly */
export function analyzeFromSessions(
  sessions: Session[],
  eloLookup?: Map<number, { elo: number }> | null
): FullDiagnostic {
  const exportData = sessionsToExport(sessions);
  return analyzeRecurseDiagnostics(exportData, eloLookup);
}

/** Build a single thinking trace for a specific ProblemAttempt (for DiagnosisPhase) */
export function buildSingleTraceFromAttempt(
  attempt: ProblemAttempt,
  problemElo: number | null,
): ThinkingTrace {
  const adapted = adaptAttempt(attempt);
  return buildSingleTrace(adapted, problemElo);
}