import type { Problem, ProblemAttempt, Session } from '../types';

export function selectNextProblem(
  allProblems: Problem[],
  currentSession: ProblemAttempt[],
  recentSessions: Session[],
  historicalData: ProblemAttempt[]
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
