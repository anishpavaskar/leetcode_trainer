import type { AttemptTelemetryEvent } from '../types';

const THINK_BEFORE_CODE_THRESHOLD_SECONDS = 60;

export interface AttemptBehaviorSummary {
  attemptId: string;
  sessionId: string;
  problemId: string;
  startedAt: string | null;
  classifySubmittedAt: string | null;
  firstEditAt: string | null;
  firstRunAt: string | null;
  completedAt: string | null;
  runCount: number;
  hintCount: number;
  result: string | null;
}

export interface TelemetryBehaviorAnalysis {
  trackedAttempts: number;
  completedAttempts: number;
  thinkBeforeCodeRate: number | null;
  medianTimeToFirstEditSeconds: number | null;
  medianTimeToFirstRunSeconds: number | null;
  avgRunsPerAttempt: number | null;
  hintEscalationRate: number | null;
  avgHintsPerAttempt: number | null;
  insights: string[];
}

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) {
    return Math.round((sorted[mid - 1] + sorted[mid]) / 2);
  }
  return sorted[mid];
}

function secondsBetween(start: string | null, end: string | null): number | null {
  if (!start || !end) return null;
  const startMs = new Date(start).getTime();
  const endMs = new Date(end).getTime();
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs < startMs) return null;
  return Math.round((endMs - startMs) / 1000);
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function buildInsights(
  completedAttempts: number,
  medianEdit: number | null,
  medianRun: number | null,
  thinkRate: number | null,
  hintRate: number | null,
  avgRuns: number | null,
): string[] {
  if (completedAttempts < 3) {
    return ['Telemetry is live, but you need 3 tracked attempts before the behavior signals stabilize.'];
  }

  const insights: string[] = [];

  if (medianEdit !== null) {
    if (medianEdit < 30) {
      insights.push('You move into the editor quickly. That keeps momentum high, but it can hide planning gaps.');
    } else if (medianEdit >= 90) {
      insights.push('You usually give yourself a real planning window before coding, which is a healthy interview habit.');
    }
  }

  if (thinkRate !== null) {
    if (thinkRate < 35) {
      insights.push('Most tracked attempts start coding within a minute. Consider slowing down long enough to lock the invariant first.');
    } else if (thinkRate >= 65) {
      insights.push('You frequently spend at least a minute planning before the first edit. That is a strong think-before-code signal.');
    }
  }

  if (hintRate !== null) {
    if (hintRate >= 50) {
      insights.push('You are asking for tutor help in at least half of tracked attempts. That is a useful pressure valve, but it can blur the true diagnosis.');
    } else if (hintRate <= 20) {
      insights.push('You stay mostly independent before asking for help, which keeps the signal cleaner.');
    }
  }

  if (avgRuns !== null) {
    if (avgRuns >= 5) {
      insights.push('You are relying on a lot of run cycles per attempt. That often points to debugging by iteration instead of tracing first.');
    } else if (avgRuns <= 2) {
      insights.push('Your run count stays low, which usually means you are validating mentally before executing.');
    }
  }

  if (medianRun !== null && medianEdit !== null && medianRun - medianEdit > 180) {
    insights.push('There is a long gap between first edit and first run. You may be waiting too long to validate the implementation.');
  }

  if (insights.length === 0) {
    insights.push('Your current behavior signals look fairly balanced. Keep collecting attempts so the system can spot sharper trends.');
  }

  return insights.slice(0, 3);
}

export function analyzeTelemetryBehavior(events: AttemptTelemetryEvent[]): TelemetryBehaviorAnalysis {
  const grouped = new Map<string, AttemptBehaviorSummary>();

  for (const event of events) {
    const existing = grouped.get(event.attemptId) ?? {
      attemptId: event.attemptId,
      sessionId: event.sessionId,
      problemId: event.problemId,
      startedAt: null,
      classifySubmittedAt: null,
      firstEditAt: null,
      firstRunAt: null,
      completedAt: null,
      runCount: 0,
      hintCount: 0,
      result: null,
    };

    switch (event.eventType) {
      case 'attempt_started':
        existing.startedAt = existing.startedAt ?? event.timestamp;
        break;
      case 'classify_submitted':
        existing.classifySubmittedAt = existing.classifySubmittedAt ?? event.timestamp;
        break;
      case 'first_edit':
        existing.firstEditAt = existing.firstEditAt ?? event.timestamp;
        break;
      case 'first_run':
        existing.firstRunAt = existing.firstRunAt ?? event.timestamp;
        break;
      case 'run_clicked':
        existing.runCount += 1;
        break;
      case 'hint_requested':
        existing.hintCount += 1;
        break;
      case 'attempt_completed':
        existing.completedAt = existing.completedAt ?? event.timestamp;
        existing.result = typeof event.payload.result === 'string' ? event.payload.result : existing.result;
        break;
    }

    grouped.set(event.attemptId, existing);
  }

  const attempts = Array.from(grouped.values()).sort((a, b) => {
    const left = a.startedAt ?? a.completedAt ?? '';
    const right = b.startedAt ?? b.completedAt ?? '';
    return left.localeCompare(right);
  });

  const completed = attempts.filter(a => a.completedAt !== null);
  const editDurations = completed
    .map(a => secondsBetween(a.classifySubmittedAt ?? a.startedAt, a.firstEditAt))
    .filter((v): v is number => v !== null);
  const runDurations = completed
    .map(a => secondsBetween(a.classifySubmittedAt ?? a.startedAt, a.firstRunAt))
    .filter((v): v is number => v !== null);

  const medianEdit = median(editDurations);
  const medianRun = median(runDurations);
  const thinkBeforeCodeRate = editDurations.length > 0
    ? Math.round((editDurations.filter(v => v >= THINK_BEFORE_CODE_THRESHOLD_SECONDS).length / editDurations.length) * 100)
    : null;
  const avgRunsPerAttempt = completed.length > 0
    ? round1(completed.reduce((sum, a) => sum + a.runCount, 0) / completed.length)
    : null;
  const hintEscalationRate = completed.length > 0
    ? Math.round((completed.filter(a => a.hintCount > 0).length / completed.length) * 100)
    : null;
  const avgHintsPerAttempt = completed.length > 0
    ? round1(completed.reduce((sum, a) => sum + a.hintCount, 0) / completed.length)
    : null;

  return {
    trackedAttempts: attempts.length,
    completedAttempts: completed.length,
    thinkBeforeCodeRate,
    medianTimeToFirstEditSeconds: medianEdit,
    medianTimeToFirstRunSeconds: medianRun,
    avgRunsPerAttempt,
    hintEscalationRate,
    avgHintsPerAttempt,
    insights: buildInsights(
      completed.length,
      medianEdit,
      medianRun,
      thinkBeforeCodeRate,
      hintEscalationRate,
      avgRunsPerAttempt,
    ),
  };
}
