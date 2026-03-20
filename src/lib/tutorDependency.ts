import type { TutorDependency, ProblemAttempt } from '../types';

/**
 * Grade how much the tutor helped on a problem attempt.
 *
 * - INDEPENDENT: 0 tutor messages, solved or partial
 * - NUDGE: 1-2 messages, solved or partial
 * - GUIDED: 3-4 messages, solved or partial
 * - DEPENDENT: 5+ messages, regardless of outcome
 * - ABANDONED: any tutor messages but stuck/skipped/timed_out
 *
 * stuck/skipped with 0 messages → undefined (not labeled — the attempt just failed)
 */
export function getTutorDependency(
  messages: number,
  result: string,
): TutorDependency | undefined {
  const failed = result === 'stuck' || result === 'skipped' || result === 'timed_out';

  if (failed) {
    return messages > 0 ? 'ABANDONED' : undefined;
  }

  if (messages === 0) return 'INDEPENDENT';
  if (messages <= 2) return 'NUDGE';
  if (messages <= 4) return 'GUIDED';
  return 'DEPENDENT';
}

/**
 * Retroactively compute tutorDependency for old attempts that don't have it.
 */
export function ensureTutorDependency(attempt: ProblemAttempt): ProblemAttempt {
  if (attempt.tutorDependency) return attempt;
  const dep = getTutorDependency(attempt.tutorMessages ?? 0, attempt.result);
  return dep ? { ...attempt, tutorDependency: dep } : attempt;
}

/** Tutor dependency multiplier for ELO scoring */
const DEPENDENCY_MULTIPLIERS: Record<TutorDependency, number> = {
  INDEPENDENT: 1.0,
  NUDGE: 0.88,
  GUIDED: 0.70,
  DEPENDENT: 0.50,
  ABANDONED: 1.0, // no modifier — score already low from stuck/skipped
};

export function getDependencyMultiplier(dep: TutorDependency | undefined): number {
  if (!dep) return 1.0;
  return DEPENDENCY_MULTIPLIERS[dep];
}

export interface IndependenceStats {
  independent: number;
  nudge: number;
  guided: number;
  dependent: number;
  abandoned: number;
  total: number;
  /** % of solved/partial attempts that were INDEPENDENT or NUDGE */
  independenceRate: number;
}

export function computeIndependenceStats(attempts: ProblemAttempt[]): IndependenceStats {
  let independent = 0;
  let nudge = 0;
  let guided = 0;
  let dependent = 0;
  let abandoned = 0;

  for (const a of attempts) {
    const dep = a.tutorDependency ?? getTutorDependency(a.tutorMessages ?? 0, a.result);
    switch (dep) {
      case 'INDEPENDENT': independent++; break;
      case 'NUDGE': nudge++; break;
      case 'GUIDED': guided++; break;
      case 'DEPENDENT': dependent++; break;
      case 'ABANDONED': abandoned++; break;
    }
  }

  const solvedOrPartial = independent + nudge + guided + dependent;
  const independenceRate = solvedOrPartial > 0
    ? Math.round(((independent + nudge) / solvedOrPartial) * 100)
    : 100;

  return {
    independent,
    nudge,
    guided,
    dependent,
    abandoned,
    total: attempts.length,
    independenceRate,
  };
}
