import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, type Observable } from 'rxjs';
import { environment } from '@environments/environment';
import type { ApiResponse } from '@app/core/http/api-response';
import { mapHttpFailure } from '@app/core/http/map-http-failure';
import type { OverviewRepositoryPort } from '../../application/ports/overview-repository.port';
import type { ActivityPeriod } from '../../domain/models/activity-period.model';
import type { Analytics } from '../../domain/models/analytics.model';
import type { ServerHealth } from '../../domain/models/server-health.model';

@Injectable()
export class HttpOverviewRepository implements OverviewRepositoryPort {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl + '/admin';

  analytics(days: ActivityPeriod): Observable<Analytics> {
    return this.http
      .get<ApiResponse<Analytics>>(`${this.base}/analytics`, { params: { days } })
      .pipe(
        map(({ data }) => data),
        mapHttpFailure(),
      );
  }

  health(): Observable<ServerHealth> {
    return this.http.get<ApiResponse<ServerHealth>>(`${this.base}/health`).pipe(
      map(({ data }) => data),
      mapHttpFailure(),
    );
  }
}
