import type { InfrastructureMetricReading } from '../../domain/models/infrastructure-metric-reading.model';
import type { InfrastructureMetrics } from '../../domain/models/infrastructure-metrics.model';
import { InfrastructureStatus } from '../../domain/models/infrastructure-status.model';

export function unwrapInfrastructureMetrics(response: unknown): InfrastructureMetrics {
  const data = field(response, 'data');
  const status = field(data, 'status');
  const checkedAt = field(data, 'checkedAt');
  const rawMetrics = field(data, 'metrics');

  if (
    !isTimestamp(checkedAt) ||
    !(
      status === InfrastructureStatus.Available ||
      status === InfrastructureStatus.Partial ||
      status === InfrastructureStatus.Disabled ||
      status === InfrastructureStatus.Unavailable
    )
  )
    throw new Error('Invalid infrastructure metrics response');

  const metrics = {
    cpu: reading(field(rawMetrics, 'cpu'), checkedAt),
    credits: reading(field(rawMetrics, 'credits'), checkedAt),
    networkIn: reading(field(rawMetrics, 'networkIn'), checkedAt),
    networkOut: reading(field(rawMetrics, 'networkOut'), checkedAt),
    statusCheckFailed: reading(field(rawMetrics, 'statusCheckFailed'), checkedAt),
  };
  const count = Object.values(metrics).filter((value) => value !== null).length;
  if (
    (status === InfrastructureStatus.Available && count !== 5) ||
    (status === InfrastructureStatus.Partial && (count === 0 || count === 5)) ||
    ((status === InfrastructureStatus.Disabled || status === InfrastructureStatus.Unavailable) &&
      count !== 0) ||
    (metrics.statusCheckFailed &&
      metrics.statusCheckFailed.value !== 0 &&
      metrics.statusCheckFailed.value !== 1)
  )
    throw new Error('Inconsistent infrastructure metrics response');

  return { status, checkedAt, metrics };
}

function field(value: unknown, key: string): unknown {
  return isRecord(value) && Object.hasOwn(value, key) ? value[key] : undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isTimestamp(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value))
    return false;
  const time = Date.parse(value);
  return Number.isFinite(time) && new Date(time).toISOString() === value;
}

function reading(value: unknown, checkedAt: string): InfrastructureMetricReading | null {
  if (value === null) return null;
  const recordedAt = field(value, 'recordedAt');
  const number = field(value, 'value');
  if (
    typeof number !== 'number' ||
    !Number.isFinite(number) ||
    number < 0 ||
    !isTimestamp(recordedAt) ||
    recordedAt > checkedAt
  )
    throw new Error('Invalid EC2 metric reading');
  return { value: number, recordedAt };
}
