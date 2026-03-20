/**
 * ═══════════════════════════════════════════════════════════════════
 *  RECURSE — ELO Rating System
 * ═══════════════════════════════════════════════════════════════════
 *
 *  Estimates your personal LeetCode ELO from your solve history.
 *
 *  This isn't vanilla ELO. It uses everything Recurse collects:
 *  - result (solved/partial/stuck/skipped)
 *  - timeSpent (fast solve = stronger signal)
 *  - failureMode (CLEAN vs IMPLEMENTATION vs RECOGNITION)
 *  - patternCorrect (did you even diagnose it right?)
 *  - stuckAt (where you broke down)
 *
 *  Each attempt is a "match" — you vs the problem's ELO.
 *  Your rating moves based on whether you won, how hard it was
 *  relative to you, and HOW you performed (not just pass/fail).
 *
 * ═══════════════════════════════════════════════════════════════════
 */

// ─── Types ──────────────────────────────────────────────────────

export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type Result = 'solved' | 'partial' | 'stuck' | 'skipped';
export type Confidence = 'high' | 'medium' | 'low';

export type FailureMode =
  | 'CLEAN'
  | 'ALMOST_CLEAN'
  | 'IMPLEMENTATION'
  | 'DEBUGGING'
  | 'LOGIC_BUG_MASKED'
  | 'RECOGNITION'
  | 'SYNTAX_AND_LOGIC'
  | string;

export interface AiDiagnosis {
  patternCorrect: boolean;
  correctPattern?: string;
  approachAssessment?: string;
  codeIssues?: string[];
  failureMode?: FailureMode;
  lesson?: string;
  optimalApproach?: string;
  structuredDiagnosis?: {
    pattern_outcome?: string;
    recovery_source?: string;
    [key: string]: unknown;
  };
}

export interface ScratchpadMetrics {
  totalCharsTyped: number;
  lineCount: number;
  containsExamples: boolean;
  containsPseudocode: boolean;
  containsComplexity: boolean;
  firstEditTimestamp: number;
  lastEditTimestamp: number;
}

export interface RecurseProblem {
  problemId: string;
  title: string;
  actualPattern: string;
  userPattern: string;
  userApproach: string;
  expectedTimeComplexity: string;
  expectedSpaceComplexity: string;
  timeSpent: number;
  result: Result;
  stuckAt: string[];
  leetcodeResult: string;
  code: string;
  scratchNotes: string;
  scratchpadMetrics?: ScratchpadMetrics;
  failureMode: FailureMode;
  aiDiagnosis?: AiDiagnosis | null;
  tutorMessages?: number;
  tutorTranscript?: unknown;
}

export interface RecurseSession {
  sessionId: string;
  date: string;
  problems: RecurseProblem[];
}

export interface RecurseProfile {
  primaryBottleneck: string;
  evidence: string;
  patternWeaknesses: string[];
  improvementAreas: string;
  trajectory: string;
  trajectoryDetail: string;
  confidence: string;
  nextAction: string;
  problemCount: number;
  updatedAt: string;
}

export interface RecurseExport {
  sessions: RecurseSession[];
  profile: RecurseProfile;
  exportedAt: string;
}

export interface EloLookupEntry {
  elo: number;
  title: string;
  difficulty: Difficulty;
  source: string;
}

export interface CsvRow {
  ID: string | number;
  Title?: string;
  Difficulty?: string;
  ELO_Best: string | number;
  ELO_Source?: string;
  [key: string]: unknown;
}

export interface HistoryEntry {
  problemId: number;
  title: string;
  problemElo: number;
  difficulty: Difficulty;
  result: Result;
  failureMode: FailureMode | null;
  patternCorrect: boolean | null;
  timeSpent: number | null;
  score: number;
  expected: number;
  K: number;
  delta: number;
  ratingBefore: number;
  ratingAfter: number;
  rd: number;
}

export interface AttemptError {
  error: string;
}

export interface RatingResult {
  rating: number;
  rd: number;
  confidence: Confidence;
  ci90: [number, number];
  ci95: [number, number];
  totalAttempts: number;
  solveRate: number;
  cleanRate: number;
  patternAccuracy: number;
}

export interface TrajectoryPoint {
  attempt: number;
  problemId: number;
  title: string;
  problemElo: number;
  result: Result;
  score: number;
  delta: number;
  rating: number;
  rd: number;
}

export interface EloRange {
  min: number;
  max: number;
}

export interface RecommendedRanges {
  stretch: EloRange;
  comfortable: EloRange;
  warmup: EloRange;
}

export interface EloLeak {
  mode: string;
  totalEloLost: number;
  count: number;
  avgLoss: number;
}

export interface Diagnostics {
  primaryLeak: EloLeak | null;
  allLeaks: EloLeak[];
  biggestLosses: HistoryEntry[];
  biggestWins: HistoryEntry[];
}

export interface ProcessResult {
  results: HistoryEntry[];
  errors: AttemptError[];
  finalRating: RatingResult;
}

export interface AnalysisResult {
  rating: RatingResult;
  trajectory: TrajectoryPoint[];
  diagnostics: Diagnostics | null;
  recommendedRange: RecommendedRanges;
  results: HistoryEntry[];
  errors: AttemptError[];
}

export interface SerializedState {
  rating: number;
  rd: number;
  history: HistoryEntry[];
}

// ─── Problem ELO lookup ─────────────────────────────────────────

export function buildEloLookup(csvRows: CsvRow[]): Map<number, EloLookupEntry> {
  const lookup = new Map<number, EloLookupEntry>();
  for (const row of csvRows) {
    const id = typeof row.ID === 'string' ? parseInt(row.ID) : row.ID;
    const elo = typeof row.ELO_Best === 'string' ? parseFloat(row.ELO_Best) : row.ELO_Best;
    if (!isNaN(id) && !isNaN(elo)) {
      lookup.set(id, {
        elo,
        title: (row.Title as string) || '',
        difficulty: (row.Difficulty as Difficulty) || 'Medium',
        source: (row.ELO_Source as string) || '',
      });
    }
  }
  return lookup;
}

function parseProblemId(recurseId: string): number | null {
  const match = String(recurseId).match(/(\d+)/);
  return match ? parseInt(match[1]) : null;
}

// ─── Config ─────────────────────────────────────────────────────

const CONFIG = {
  INITIAL_RATING: 1500,
  INITIAL_RD: 350,
  MIN_RD: 60,
  MAX_RD: 350,

  BASE_K: 48,
  MIN_K: 16,
  K_DECAY_RATE: 0.04,

  RD_DECAY: 0.91,

  // ── Score modifiers ──────────────────────────────────────────
  // Not binary. HOW you solved matters.
  //
  //  solved + CLEAN:             you crushed it          → 1.0
  //  solved + ALMOST_CLEAN:      minor hiccups           → 0.95
  //  solved + IMPLEMENTATION:    right idea, messy exec   → 0.85
  //  solved + DEBUGGING:         got there eventually     → 0.80
  //  solved + LOGIC_BUG_MASKED:  sketchy but it works     → 0.75
  //  solved + wrong pattern:     lucky / brute forced     → 0.70
  //  partial + Accepted:         half credit              → 0.45
  //  partial + not submitted:    made progress            → 0.30
  //  stuck:                      couldn't crack it        → 0.10
  //  skipped:                    honest bail              → 0.05

  EXPECTED_TIME: { Easy: 15, Medium: 30, Hard: 50 } as Record<Difficulty, number>,
  FAST_THRESHOLD: 0.5,
  SLOW_THRESHOLD: 3.0,
  FAST_BONUS: 0.10,
  SLOW_PENALTY: -0.08,
} as const;

// ─── Core math ──────────────────────────────────────────────────

function expectedScore(playerRating: number, problemRating: number): number {
  return 1.0 / (1.0 + Math.pow(10, (problemRating - playerRating) / 400));
}

function getK(attemptCount: number): number {
  return CONFIG.MIN_K + (CONFIG.BASE_K - CONFIG.MIN_K) *
    Math.exp(-CONFIG.K_DECAY_RATE * attemptCount);
}

function scoreAttempt(problem: RecurseProblem, difficulty: Difficulty): number {
  const { result, failureMode, timeSpent, leetcodeResult } = problem;
  const patternCorrect = problem.aiDiagnosis?.patternCorrect ?? true;
  const patternOutcome = problem.aiDiagnosis?.structuredDiagnosis?.pattern_outcome;
  const recoverySource = problem.aiDiagnosis?.structuredDiagnosis?.recovery_source;

  let score: number;

  if (result === 'solved') {
    if (failureMode === 'CLEAN')                score = 1.0;
    else if (failureMode === 'ALMOST_CLEAN')    score = 0.95;
    else if (!patternCorrect)                   score = 0.70;
    else if (failureMode === 'DEBUGGING')       score = 0.80;
    else if (failureMode === 'LOGIC_BUG_MASKED') score = 0.75;
    else                                        score = 0.85;
  } else if (result === 'partial') {
    score = (leetcodeResult === 'Accepted') ? 0.45 : 0.30;
  } else if (result === 'stuck') {
    score = 0.10;
  } else if (result === 'skipped') {
    score = 0.05;
  } else {
    score = 0.10;
  }

  // Pattern outcome modifier (v2 structured diagnosis)
  // Overrides the legacy patternCorrect binary when available
  if (patternOutcome) {
    if (patternOutcome === 'corrected_during_attempt' && recoverySource === 'self') {
      score *= 0.90; // mild penalty — you caught it yourself
    } else if (patternOutcome === 'corrected_after_hint') {
      score *= 0.75; // needed help to correct
    } else if (patternOutcome === 'never_corrected') {
      score *= 0.70; // same as legacy wrong-pattern penalty
    }
    // correct_immediately: no penalty (default behavior)
  }

  // Time modifier (only for solves — penalizing time on failures is cruel)
  const expectedTime = CONFIG.EXPECTED_TIME[difficulty] || 30;
  if (typeof timeSpent === 'number' && timeSpent > 0 && result === 'solved') {
    const ratio = timeSpent / expectedTime;
    if (ratio < CONFIG.FAST_THRESHOLD)      score += CONFIG.FAST_BONUS;
    else if (ratio > CONFIG.SLOW_THRESHOLD) score += CONFIG.SLOW_PENALTY;
  }

  // Tutor usage penalty — more help = less independent credit
  //  0 messages: 1.0x (no penalty)
  //  1-2:        0.85x
  //  3-4:        0.65x
  //  5+:         0.45x
  const tutorCount = typeof problem.tutorMessages === 'number' ? problem.tutorMessages : 0;
  if (tutorCount > 0) {
    const tutorMultiplier = tutorCount <= 2 ? 0.85 : tutorCount <= 4 ? 0.65 : 0.45;
    score *= tutorMultiplier;
  }

  return Math.max(0, Math.min(1.1, score));
}

// ─── ELO System ─────────────────────────────────────────────────

export class EloRatingSystem {
  rating: number;
  rd: number;
  history: HistoryEntry[];
  eloLookup: Map<number, EloLookupEntry> | null;

  constructor(initialRating: number = CONFIG.INITIAL_RATING) {
    this.rating = initialRating;
    this.rd = CONFIG.INITIAL_RD;
    this.history = [];
    this.eloLookup = null;
  }

  loadRatings(lookup: Map<number, EloLookupEntry>): void {
    this.eloLookup = lookup;
  }

  processAttempt(
    problem: RecurseProblem,
    overrideElo: number | null = null
  ): HistoryEntry | AttemptError {
    const numericId = parseProblemId(problem.problemId);
    if (numericId === null) {
      return { error: `Cannot parse ID: ${problem.problemId}` };
    }

    let problemElo = overrideElo;
    let problemData: EloLookupEntry | null = null;
    if (problemElo === null && this.eloLookup) {
      const found = this.eloLookup.get(numericId);
      if (found) {
        problemData = found;
        problemElo = found.elo;
      }
    }
    if (problemElo === null) {
      return { error: `No ELO for #${numericId} (${problem.title})` };
    }

    const difficulty: Difficulty = problemData?.difficulty || 'Medium';
    const ratingBefore = this.rating;
    const expected = expectedScore(this.rating, problemElo);
    const actual = scoreAttempt(problem, difficulty);
    const K = getK(this.history.length);
    const delta = K * (actual - expected);

    this.rating = Math.round((this.rating + delta) * 10) / 10;
    this.rd = Math.max(CONFIG.MIN_RD, this.rd * CONFIG.RD_DECAY);

    const entry: HistoryEntry = {
      problemId: numericId,
      title: problem.title,
      problemElo: Math.round(problemElo),
      difficulty,
      result: problem.result,
      failureMode: problem.failureMode || null,
      patternCorrect: problem.aiDiagnosis?.patternCorrect ?? null,
      timeSpent: problem.timeSpent || null,
      score: Math.round(actual * 1000) / 1000,
      expected: Math.round(expected * 1000) / 1000,
      K: Math.round(K * 10) / 10,
      delta: Math.round(delta * 10) / 10,
      ratingBefore: Math.round(ratingBefore),
      ratingAfter: Math.round(this.rating),
      rd: Math.round(this.rd),
    };
    this.history.push(entry);
    return entry;
  }

  processExport(exportData: RecurseExport): ProcessResult {
    const results: HistoryEntry[] = [];
    const errors: AttemptError[] = [];

    for (const session of exportData.sessions || []) {
      for (const problem of session.problems || []) {
        const r = this.processAttempt(problem);
        if ('error' in r) errors.push(r);
        else results.push(r);
      }
    }

    return { results, errors, finalRating: this.getRating() };
  }

  getRating(): RatingResult {
    const solved = this.history.filter(h => h.result === 'solved').length;
    const clean = this.history.filter(h =>
      h.failureMode === 'CLEAN' || h.failureMode === 'ALMOST_CLEAN'
    ).length;
    const patternOk = this.history.filter(h =>
      h.failureMode !== 'RECOGNITION'
    ).length;

    return {
      rating: Math.round(this.rating),
      rd: Math.round(this.rd),
      confidence: this.rd < 80 ? 'high' : this.rd < 150 ? 'medium' : 'low',
      ci90: [
        Math.round(this.rating - 1.645 * this.rd),
        Math.round(this.rating + 1.645 * this.rd),
      ],
      ci95: [
        Math.round(this.rating - 1.96 * this.rd),
        Math.round(this.rating + 1.96 * this.rd),
      ],
      totalAttempts: this.history.length,
      solveRate: this.history.length > 0
        ? Math.round((solved / this.history.length) * 100) : 0,
      cleanRate: solved > 0
        ? Math.round((clean / solved) * 100) : 0,
      patternAccuracy: this.history.length > 0
        ? Math.round((patternOk / this.history.length) * 100) : 0,
    };
  }

  getTrajectory(): TrajectoryPoint[] {
    return this.history.map((h, i) => ({
      attempt: i + 1,
      problemId: h.problemId,
      title: h.title,
      problemElo: h.problemElo,
      result: h.result,
      score: h.score,
      delta: h.delta,
      rating: h.ratingAfter,
      rd: h.rd,
    }));
  }

  getRecommendedRange(range: number = 150): RecommendedRanges {
    const r = Math.round(this.rating);
    return {
      stretch:     { min: r + 50,    max: r + range },
      comfortable: { min: r - 50,    max: r + 50 },
      warmup:      { min: r - range, max: r - 50 },
    };
  }

  getDiagnostics(): Diagnostics | null {
    if (this.history.length === 0) return null;

    const lostByMode: Record<string, number> = {};
    const countByMode: Record<string, number> = {};
    for (const h of this.history) {
      const mode = h.failureMode || 'UNKNOWN';
      if (h.delta < 0) {
        lostByMode[mode] = (lostByMode[mode] || 0) + Math.abs(h.delta);
        countByMode[mode] = (countByMode[mode] || 0) + 1;
      }
    }

    const leaks: EloLeak[] = Object.entries(lostByMode)
      .map(([mode, lost]) => ({
        mode,
        totalEloLost: Math.round(lost * 10) / 10,
        count: countByMode[mode],
        avgLoss: Math.round((lost / countByMode[mode]) * 10) / 10,
      }))
      .sort((a, b) => b.totalEloLost - a.totalEloLost);

    const biggestLosses = [...this.history]
      .filter(h => h.delta < 0)
      .sort((a, b) => a.delta - b.delta)
      .slice(0, 5);

    const biggestWins = [...this.history]
      .filter(h => h.delta > 0)
      .sort((a, b) => b.delta - a.delta)
      .slice(0, 5);

    return { primaryLeak: leaks[0] || null, allLeaks: leaks, biggestLosses, biggestWins };
  }

  toJSON(): SerializedState {
    return { rating: this.rating, rd: this.rd, history: this.history };
  }

  static fromJSON(
    json: SerializedState,
    eloLookup: Map<number, EloLookupEntry> | null = null
  ): EloRatingSystem {
    const sys = new EloRatingSystem(json.rating);
    sys.rd = json.rd;
    sys.history = json.history || [];
    if (eloLookup) sys.eloLookup = eloLookup;
    return sys;
  }
}

// ─── One-shot analysis ──────────────────────────────────────────

export function analyzeExport(
  exportData: RecurseExport,
  eloLookup: Map<number, EloLookupEntry>
): AnalysisResult {
  const sys = new EloRatingSystem();
  sys.loadRatings(eloLookup);
  const { results, errors } = sys.processExport(exportData);

  return {
    rating: sys.getRating(),
    trajectory: sys.getTrajectory(),
    diagnostics: sys.getDiagnostics(),
    recommendedRange: sys.getRecommendedRange(),
    results,
    errors,
  };
}