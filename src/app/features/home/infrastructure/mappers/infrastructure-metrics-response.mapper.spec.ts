import { InfrastructureStatus } from '../../domain/models/infrastructure-status.model';
import { unwrapInfrastructureMetrics } from './infrastructure-metrics-response.mapper';

const cpu = { value: 3, recordedAt: '2026-12-05T22:35:00.000Z', extra: 'internal' };
const metrics = { cpu, credits: null, networkIn: null, networkOut: null, statusCheckFailed: null };
const sample = {
  status: InfrastructureStatus.Partial,
  checkedAt: '2026-12-05T22:40:00.000Z',
  metrics,
};

describe('infrastructure metrics response', () => {
  it('keeps missing readings distinct from real zeros and drops undeclared fields', () => {
    const snapshot = unwrapInfrastructureMetrics({ data: sample });
    expect(snapshot.metrics.cpu).toEqual({ value: 3, recordedAt: cpu.recordedAt });
    expect(snapshot.metrics.statusCheckFailed).toBeNull();
    const withCheck = unwrapInfrastructureMetrics({
      data: { ...sample, metrics: { ...metrics, statusCheckFailed: { ...cpu, value: 0 } } },
    });
    expect(withCheck.metrics.statusCheckFailed?.value).toBe(0);
  });

  it('rejects inconsistent statuses, missing entries, malformed values and future timestamps', () => {
    expect(() =>
      unwrapInfrastructureMetrics({ data: { ...sample, status: InfrastructureStatus.Available } }),
    ).toThrow();
    expect(() => unwrapInfrastructureMetrics({ data: { ...sample, metrics: { cpu } } })).toThrow();
    expect(() =>
      unwrapInfrastructureMetrics({
        data: { ...sample, metrics: { ...metrics, cpu: { ...cpu, value: NaN } } },
      }),
    ).toThrow();
    expect(() =>
      unwrapInfrastructureMetrics({
        data: {
          ...sample,
          metrics: { ...metrics, cpu: { ...cpu, recordedAt: '2026-12-05T22:45:00.000Z' } },
        },
      }),
    ).toThrow();
  });
});
