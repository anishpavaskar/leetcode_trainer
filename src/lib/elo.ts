/**
 * ═══════════════════════════════════════════════════════════════════
 *  RECURSE — ELO Rating System (Advanced)
 * ═══════════════════════════════════════════════════════════════════
 *
 *  Glicko-inspired ELO with K-factor decay, RD (rating deviation),
 *  and score modifiers based on failure mode, time, and pattern accuracy.
 *
 *  Each attempt is a "match" — you vs the problem's ELO.
 *  Your rating moves based on whether you won, how hard it was
 *  relative to you, and HOW you performed (not just pass/fail).
 *
 * ═══════════════════════════════════════════════════════════════════
 */

import type { ProblemAttempt, Problem } from '../types';
import { getDependencyMultiplier, getTutorDependency } from './tutorDependency';

// ─── Types ──────────────────────────────────────────────────────

export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type Result = 'solved' | 'partial' | 'stuck' | 'skipped';
export type Confidence = 'high' | 'medium' | 'low';

export type EloFailureMode =
  | 'CLEAN'
  | 'ALMOST_CLEAN'
  | 'IMPLEMENTATION'
  | 'DEBUGGING'
  | 'LOGIC_BUG_MASKED'
  | 'RECOGNITION'
  | 'SYNTAX_AND_LOGIC'
  | string;

export interface HistoryEntry {
  problemId: number;
  title: string;
  problemElo: number;
  difficulty: Difficulty;
  result: Result;
  failureMode: EloFailureMode | null;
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

export interface SerializedState {
  rating: number;
  rd: number;
  history: HistoryEntry[];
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

// ─── Adapter: ProblemAttempt → internal format ──────────────────

interface InternalAttempt {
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
  failureMode: EloFailureMode;
  aiDiagnosis?: { patternCorrect: boolean; [key: string]: unknown } | null;
  tutorMessages: number;
  tutorDependencyMultiplier: number;
}

function adaptAttempt(attempt: ProblemAttempt): InternalAttempt {
  return {
    problemId: attempt.problemId,
    title: attempt.title,
    actualPattern: attempt.actualPattern,
    userPattern: attempt.userPattern,
    userApproach: attempt.userApproach,
    expectedTimeComplexity: attempt.expectedTimeComplexity,
    expectedSpaceComplexity: attempt.expectedSpaceComplexity,
    timeSpent: attempt.timeSpent,
    // Map 'timed_out' → 'stuck' for the elo system
    result: attempt.result === 'timed_out' ? 'stuck' : attempt.result as Result,
    stuckAt: attempt.stuckAt,
    leetcodeResult: attempt.leetcodeResult,
    code: attempt.code,
    scratchNotes: attempt.scratchNotes,
    failureMode: attempt.failureMode,
    aiDiagnosis: attempt.aiDiagnosis ? {
      patternCorrect: attempt.aiDiagnosis.patternCorrect,
    } : null,
    tutorMessages: attempt.tutorMessages ?? 0,
    tutorDependencyMultiplier: getDependencyMultiplier(
      attempt.tutorDependency ?? getTutorDependency(attempt.tutorMessages ?? 0, attempt.result),
    ),
  };
}

function scoreAttempt(problem: InternalAttempt, difficulty: Difficulty): number {
  const { result, failureMode, timeSpent, leetcodeResult } = problem;
  const patternCorrect = problem.aiDiagnosis?.patternCorrect ?? true;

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

  // Time modifier (only for solves)
  const expectedTime = CONFIG.EXPECTED_TIME[difficulty] || 30;
  if (typeof timeSpent === 'number' && timeSpent > 0 && result === 'solved') {
    const ratio = (timeSpent / 60) / expectedTime;
    if (ratio < CONFIG.FAST_THRESHOLD)      score += CONFIG.FAST_BONUS;
    else if (ratio > CONFIG.SLOW_THRESHOLD) score += CONFIG.SLOW_PENALTY;
  }

  // Tutor dependency modifier
  score *= problem.tutorDependencyMultiplier;

  return Math.max(0, Math.min(1.1, score));
}

// ─── Problem ELO lookup from problems array ─────────────────────

function parseProblemId(recurseId: string): number | null {
  const match = String(recurseId).match(/(\d+)/);
  return match ? parseInt(match[1]) : null;
}

// ─── ELO System ─────────────────────────────────────────────────

export class EloRatingSystem {
  rating: number;
  rd: number;
  history: HistoryEntry[];
  private eloLookup: Map<string, { elo: number; difficulty: Difficulty }>;

  constructor(initialRating: number = CONFIG.INITIAL_RATING) {
    this.rating = initialRating;
    this.rd = CONFIG.INITIAL_RD;
    this.history = [];
    this.eloLookup = new Map();
  }

  /** Build lookup from the app's problems array */
  loadFromProblems(problems: Problem[]): void {
    this.eloLookup = new Map();
    for (const p of problems) {
      if (p.elo) {
        this.eloLookup.set(p.id, { elo: p.elo, difficulty: p.difficulty });
      }
    }
  }

  /** Process a single ProblemAttempt and return the history entry + delta */
  processAttempt(
    attempt: ProblemAttempt,
    overrideElo: number | null = null
  ): HistoryEntry | { error: string } {
    const adapted = adaptAttempt(attempt);
    const numericId = parseProblemId(adapted.problemId);
    if (numericId === null) {
      return { error: `Cannot parse ID: ${adapted.problemId}` };
    }

    let problemElo = overrideElo;
    let difficulty: Difficulty = 'Medium';

    if (problemElo === null) {
      const found = this.eloLookup.get(adapted.problemId);
      if (found) {
        problemElo = found.elo;
        difficulty = found.difficulty;
      }
    }

    if (problemElo === null) {
      return { error: `No ELO for #${numericId} (${adapted.title})` };
    }

    const ratingBefore = this.rating;
    const expected = expectedScore(this.rating, problemElo);
    const actual = scoreAttempt(adapted, difficulty);
    const K = getK(this.history.length);
    const delta = K * (actual - expected);

    this.rating = Math.round((this.rating + delta) * 10) / 10;
    this.rd = Math.max(CONFIG.MIN_RD, this.rd * CONFIG.RD_DECAY);

    const entry: HistoryEntry = {
      problemId: numericId,
      title: adapted.title,
      problemElo: Math.round(problemElo),
      difficulty,
      result: adapted.result,
      failureMode: adapted.failureMode || null,
      patternCorrect: adapted.aiDiagnosis?.patternCorrect ?? null,
      timeSpent: adapted.timeSpent || null,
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

  /** Get the last N history entries */
  getRecentHistory(n: number): HistoryEntry[] {
    return this.history.slice(-n);
  }

  toJSON(): SerializedState {
    return { rating: this.rating, rd: this.rd, history: this.history };
  }

  static fromJSON(json: SerializedState): EloRatingSystem {
    const sys = new EloRatingSystem(json.rating);
    sys.rd = json.rd;
    sys.history = json.history || [];
    return sys;
  }
}

// ─── Percentile mapping ─────────────────────────────────────────

const PERCENTILE_MAP: [number, number][] = [
  [1100, 90], [1200, 80], [1300, 65], [1400, 50], [1500, 35],
  [1600, 25], [1700, 15], [1800, 10], [1900, 5], [2000, 3], [2100, 1],
];

export function getPercentile(rating: number): string {
  for (let i = 0; i < PERCENTILE_MAP.length; i++) {
    if (rating <= PERCENTILE_MAP[i][0]) {
      if (i === 0) return `Top ${PERCENTILE_MAP[0][1]}%`;
      const [prevElo, prevPct] = PERCENTILE_MAP[i - 1];
      const [curElo, curPct] = PERCENTILE_MAP[i];
      const pct = Math.round(prevPct - ((rating - prevElo) / (curElo - prevElo)) * (prevPct - curPct));
      return `Top ${Math.max(1, pct)}%`;
    }
  }
  return 'Top 1%';
}

// ─── Badge color helper ─────────────────────────────────────────

export function getEloBadgeColor(elo: number): string {
  if (elo < 1400) return 'text-success bg-success/10';
  if (elo < 1700) return 'text-accent bg-accent/10';
  if (elo < 2000) return 'text-warning bg-warning/10';
  return 'text-failure bg-failure/10';
}

// ─── localStorage persistence ───────────────────────────────────

const ELO_SYSTEM_KEY = 'recurse-elo-system';

export function loadEloSystem(problems: Problem[]): EloRatingSystem {
  try {
    const raw = localStorage.getItem(ELO_SYSTEM_KEY);
    if (raw) {
      const json = JSON.parse(raw) as SerializedState;
      const sys = EloRatingSystem.fromJSON(json);
      sys.loadFromProblems(problems);
      return sys;
    }
  } catch {
    // Corrupted — start fresh
  }
  const sys = new EloRatingSystem();
  sys.loadFromProblems(problems);
  return sys;
}

export function saveEloSystem(sys: EloRatingSystem): void {
  localStorage.setItem(ELO_SYSTEM_KEY, JSON.stringify(sys.toJSON()));
}
