import type { InfrastructureMetric } from './infrastructure-metric.model';
import type { InfrastructureMetricReading } from './infrastructure-metric-reading.model';
import type { InfrastructureStatus } from './infrastructure-status.model';

export interface InfrastructureMetrics {
  readonly status: InfrastructureStatus;
  readonly checkedAt: string;
  readonly metrics: Readonly<Record<InfrastructureMetric, InfrastructureMetricReading | null>>;
}
