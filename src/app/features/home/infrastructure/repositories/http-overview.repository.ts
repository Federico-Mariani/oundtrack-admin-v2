import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, type Observable } from 'rxjs';
import { environment } from '@environments/environment';
import { mapHttpFailure } from '@app/core/http/map-http-failure';
import type { OverviewRepositoryPort } from '../../application/ports/overview-repository.port';
import type { ActivityPeriod } from '../../domain/models/activity-period.model';
import type { Analytics } from '../../domain/models/analytics.model';
import type { InfrastructureMetrics } from '../../domain/models/infrastructure-metrics.model';
import { unwrapInfrastructureMetrics } from '../mappers/infrastructure-metrics-response.mapper';
import type { ServerHealth } from '../../domain/models/server-health.model';
import { unwrapAnalytics, unwrapServerHealth } from '../mappers/overview-response.mapper';

const OVERVIEW_REQUEST_TIMEOUT_MS = 10_000;

@Injectable()
export class HttpOverviewRepository implements OverviewRepositoryPort {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl + '/admin';

  analytics(days: ActivityPeriod): Observable<Analytics> {
    return this.http
      .get<unknown>(`${this.base}/analytics`, {
        params: { days },
        timeout: OVERVIEW_REQUEST_TIMEOUT_MS,
      })
      .pipe(
        map((response) => unwrapAnalytics(response, days)),
        mapHttpFailure(),
      );
  }

  health(): Observable<ServerHealth> {
    return this.http
      .get<unknown>(`${this.base}/health`, { timeout: OVERVIEW_REQUEST_TIMEOUT_MS })
      .pipe(map(unwrapServerHealth), mapHttpFailure());
  }

  infrastructure(): Observable<InfrastructureMetrics> {
    return this.http
      .get<unknown>(`${this.base}/health/infrastructure`, { timeout: OVERVIEW_REQUEST_TIMEOUT_MS })
      .pipe(map(unwrapInfrastructureMetrics), mapHttpFailure());
  }
}
