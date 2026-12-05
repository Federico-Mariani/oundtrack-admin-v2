import type { ActivityPeriod } from '../../domain/models/activity-period.model';
import type { ActivityDay } from '../../domain/models/activity-day.model';
import type { Analytics } from '../../domain/models/analytics.model';
import { ServiceHealth, type ServerHealth } from '../../domain/models/server-health.model';

const DAY_MS = 86_400_000;

export function unwrapAnalytics(response: unknown, days: ActivityPeriod): Analytics {
  if (!isRecord(response) || !isRecord(response['data']) || !isAnalytics(response['data'], days)) {
    throw new Error('Invalid overview analytics response');
  }
  const { capturedAt, buckets } = response['data'];
  return {
    days,
    capturedAt,
    buckets: buckets.map(
      ({ date, registrations, rankedMatches, friendlyMatches, soloMatches }) => ({
        date,
        registrations,
        rankedMatches,
        friendlyMatches,
        soloMatches,
      }),
    ),
  };
}

export function unwrapServerHealth(response: unknown): ServerHealth {
  if (!isRecord(response) || !isRecord(response['data']) || !isServerHealth(response['data'])) {
    throw new Error('Invalid overview health response');
  }
  const { capturedAt, uptimeSeconds, memory, services } = response['data'];
  return {
    capturedAt,
    uptimeSeconds,
    memory: { rssBytes: memory.rssBytes, heapUsedBytes: memory.heapUsedBytes },
    services: { mysql: services.mysql, redis: services.redis },
  };
}

function isAnalytics(
  record: Record<string, unknown>,
  days: ActivityPeriod,
): record is Record<string, unknown> & Analytics {
  const snapshot = record['capturedAt'];
  const buckets = record['buckets'];
  if (
    record['days'] !== days ||
    !isUtcTimestamp(snapshot) ||
    !Array.isArray(buckets) ||
    buckets.length !== days
  ) {
    return false;
  }
  const lastDay = Date.parse(snapshot.slice(0, 10));
  return buckets.every((bucket: unknown, index) => {
    const expected = new Date(lastDay - (days - index - 1) * DAY_MS).toISOString().slice(0, 10);
    return isActivityDay(bucket, expected);
  });
}

function isActivityDay(value: unknown, date: string): value is ActivityDay {
  return (
    isRecord(value) &&
    value['date'] === date &&
    isCount(value['registrations']) &&
    isCount(value['rankedMatches']) &&
    isCount(value['friendlyMatches']) &&
    isCount(value['soloMatches'])
  );
}

function isServerHealth(
  record: Record<string, unknown>,
): record is Record<string, unknown> & ServerHealth {
  const services = record['services'];
  const memory = record['memory'];
  return (
    isUtcTimestamp(record['capturedAt']) &&
    isCount(record['uptimeSeconds']) &&
    isRecord(memory) &&
    isCount(memory['rssBytes']) &&
    isCount(memory['heapUsedBytes']) &&
    isRecord(services) &&
    isServiceHealth(services['mysql']) &&
    isServiceHealth(services['redis'])
  );
}

function isServiceHealth(value: unknown): value is ServerHealth['services']['mysql'] {
  return value === ServiceHealth.Healthy || value === ServiceHealth.Unavailable;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function isUtcTimestamp(value: unknown): value is string {
  if (
    typeof value !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/.test(value)
  ) {
    return false;
  }
  const timestamp = Date.parse(value);
  const canonical = value.length === 20 ? value.slice(0, -1) + '.000Z' : value;
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString() === canonical;
}
