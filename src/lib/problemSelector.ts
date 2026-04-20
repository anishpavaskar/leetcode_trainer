import type { Problem, ProblemAttempt, PatternType, Session } from '../types';

export function selectNextProblem(
  allProblems: Problem[],
  currentSession: ProblemAttempt[],
  recentSessions: Session[],
  historicalData: ProblemAttempt[],
  eloRange?: { min: number; max: number }
): Problem {
  // 1. Filter out problems already done this session
  const doneThisSession = new Set(currentSession.map(a => a.problemId));
  let candidates = allProblems.filter(p => !doneThisSession.has(p.id));

  // 2. Filter out problems done in last 2 sessions
  const recentProblemIds = new Set(
    recentSessions.flatMap(s => s.problems.map(p => p.problemId))
  );
  const filtered = candidates.filter(p => !recentProblemIds.has(p.id));
  if (filtered.length > 0) candidates = filtered;

  // 3. Don't serve same pattern as the last problem (interleaving)
  if (currentSession.length > 0) {
    const lastPattern = currentSession[currentSession.length - 1].actualPattern;
    const interleaved = candidates.filter(p => p.pattern !== lastPattern);
    if (interleaved.length > 0) candidates = interleaved;
  }

  // 4. Weight by tier
  const tierWeights: Record<number, number> = { 1: 0.6, 2: 0.3, 3: 0.1 };

  // 5. Calculate pattern solve rates from historical data
  const patternStats = new Map<string, { solved: number; total: number }>();
  for (const attempt of historicalData) {
    const stats = patternStats.get(attempt.actualPattern) || { solved: 0, total: 0 };
    stats.total++;
    if (attempt.result === 'solved') stats.solved++;
    patternStats.set(attempt.actualPattern, stats);
  }

  // 6. Build weighted selection
  const weighted = candidates.map(p => {
    let weight = tierWeights[p.tier] || 0.1;

    // Multiply DP and Trie weights by 1.3 (known weaknesses)
    if (p.pattern === 'Dynamic Programming' || p.pattern === 'Trie') {
      weight *= 1.3;
    }

    // After session 1: multiply by 1.5 for patterns with <50% solve rate
    if (historicalData.length > 0) {
      const stats = patternStats.get(p.pattern);
      if (stats && stats.total > 0 && (stats.solved / stats.total) < 0.5) {
        weight *= 1.5;
      }
    }

    // Prefer problems within ±150 of current rating (comfortable range)
    if (eloRange && p.elo) {
      if (p.elo >= eloRange.min && p.elo <= eloRange.max) {
        weight *= 2.0; // Strong preference for in-range problems
      }
    }

    return { problem: p, weight };
  });

  // 7. Random selection using weighted probabilities
  const totalWeight = weighted.reduce((sum, w) => sum + w.weight, 0);
  let random = Math.random() * totalWeight;
  for (const { problem, weight } of weighted) {
    random -= weight;
    if (random <= 0) return problem;
  }

  return weighted[weighted.length - 1].problem;
}

/** Build a confusion matrix: what patterns users misclassify as what */
function buildConfusionMatrix(history: ProblemAttempt[]): Map<PatternType, Map<PatternType, number>> {
  const matrix = new Map<PatternType, Map<PatternType, number>>();
  for (const a of history) {
    if (a.userPattern !== a.actualPattern) {
      if (!matrix.has(a.actualPattern)) matrix.set(a.actualPattern, new Map());
      const row = matrix.get(a.actualPattern)!;
      row.set(a.userPattern, (row.get(a.userPattern) || 0) + 1);
    }
  }
  return matrix;
}

/** Select problems targeting the user's weakest patterns (below 50% classification accuracy) */
export function selectWeaknessProblems(
  allProblems: Problem[],
  history: ProblemAttempt[],
  count = 5,
): Problem[] {
  // Compute per-pattern classification accuracy
  const patternAcc: Record<string, { correct: number; total: number }> = {};
  for (const a of history) {
    if (!patternAcc[a.actualPattern]) patternAcc[a.actualPattern] = { correct: 0, total: 0 };
    patternAcc[a.actualPattern].total++;
    if (a.userPattern === a.actualPattern) patternAcc[a.actualPattern].correct++;
  }

  // Weak patterns: below 50% accuracy with 2+ attempts
  const weakPatterns = Object.entries(patternAcc)
    .filter(([, { correct, total }]) => total >= 2 && correct / total < 0.5)
    .map(([p]) => p as PatternType);

  if (weakPatterns.length === 0) {
    // Fallback: all patterns with any mistakes
    const anyWeak = Object.entries(patternAcc)
      .filter(([, { correct, total }]) => correct < total)
      .sort((a, b) => (a[1].correct / a[1].total) - (b[1].correct / b[1].total))
      .map(([p]) => p as PatternType);
    if (anyWeak.length > 0) weakPatterns.push(...anyWeak.slice(0, 3));
  }

  if (weakPatterns.length === 0) return allProblems.slice(0, count);

  // Check confusion matrix for specific confusions (e.g. DP→Greedy)
  const confusion = buildConfusionMatrix(history);

  // Filter problems to weak patterns
  const candidates = allProblems.filter(p => weakPatterns.includes(p.pattern));

  // Weight candidates: problems whose pattern is commonly confused with another get priority
  const weighted = candidates.map(p => {
    let weight = 1;
    const confusions = confusion.get(p.pattern);
    if (confusions) {
      // Higher weight for patterns with more confusion
      weight += Array.from(confusions.values()).reduce((s, v) => s + v, 0);
    }
    // Prefer problems not already attempted
    const attempted = history.some(a => a.problemId === p.id);
    if (!attempted) weight *= 1.5;
    return { problem: p, weight };
  });

  // Sort by weight descending, pick top N
  weighted.sort((a, b) => b.weight - a.weight);
  const selected = weighted.slice(0, count).map(w => w.problem);

  // If not enough candidates, fill with random from other patterns
  if (selected.length < count) {
    const selectedIds = new Set(selected.map(p => p.id));
    const fill = allProblems
      .filter(p => !selectedIds.has(p.id))
      .slice(0, count - selected.length);
    selected.push(...fill);
  }

  return selected;
}

/** Get all past failed attempts suitable for retry */
export function getRetryableProblemIds(history: ProblemAttempt[]): ProblemAttempt[] {
  return history.filter(a =>
    a.result === 'stuck' || a.result === 'timed_out' ||
    a.failureMode === 'RECOGNITION' || a.failureMode === 'APPROACH'
  );
}
