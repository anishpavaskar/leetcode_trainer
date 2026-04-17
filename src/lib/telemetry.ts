import type { AttemptTelemetryEvent } from '../types';

const TELEMETRY_KEY = 'recurse-attempt-telemetry';
const MAX_EVENTS = 5000;

function buildEventId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `telemetry-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function saveTelemetryEvents(events: AttemptTelemetryEvent[]): void {
  const trimmed = events.length > MAX_EVENTS ? events.slice(events.length - MAX_EVENTS) : events;
  localStorage.setItem(TELEMETRY_KEY, JSON.stringify(trimmed));
}

export function getTelemetryEvents(): AttemptTelemetryEvent[] {
  const raw = localStorage.getItem(TELEMETRY_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed as AttemptTelemetryEvent[] : [];
  } catch {
    return [];
  }
}

export function recordTelemetryEvent(
  event: Omit<AttemptTelemetryEvent, 'eventId' | 'timestamp'> & {
    eventId?: string;
    timestamp?: string;
  },
): AttemptTelemetryEvent {
  const fullEvent: AttemptTelemetryEvent = {
    ...event,
    eventId: event.eventId ?? buildEventId(),
    timestamp: event.timestamp ?? new Date().toISOString(),
  };
  const events = getTelemetryEvents();
  events.push(fullEvent);
  saveTelemetryEvents(events);
  return fullEvent;
}

export function mergeTelemetryEvents(imported: AttemptTelemetryEvent[]): number {
  if (imported.length === 0) return 0;

  const existing = getTelemetryEvents();
  const seen = new Set(existing.map(e => e.eventId));
  let added = 0;

  for (const event of imported) {
    if (!event?.eventId || seen.has(event.eventId)) continue;
    existing.push(event);
    seen.add(event.eventId);
    added++;
  }

  if (added > 0) {
    existing.sort((a, b) => a.timestamp.localeCompare(b.timestamp));
    saveTelemetryEvents(existing);
  }

  return added;
}
