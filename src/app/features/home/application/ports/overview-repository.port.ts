import type { Observable } from 'rxjs';
import type { InfrastructureMetrics } from '../../domain/models/infrastructure-metrics.model';
import type { Analytics } from '../../domain/models/analytics.model';
import type { ServerHealth } from '../../domain/models/server-health.model';
import type { ActivityPeriod } from '../../domain/models/activity-period.model';

export interface OverviewRepositoryPort {
  analytics(days: ActivityPeriod): Observable<Analytics>;
  health(): Observable<ServerHealth>;
  infrastructure(): Observable<InfrastructureMetrics>;
}
