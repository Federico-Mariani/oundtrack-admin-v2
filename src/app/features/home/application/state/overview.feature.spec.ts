import { RequestErrorCode } from '@shared/state/request/request-error';
import { RequestStatus } from '@shared/state/request/request-status';
import { ActivityPeriod } from '../../domain/models/activity-period.model';
import { ServiceHealth } from '../../domain/models/server-health.model';
import { AnalyticsActions } from './actions/analytics.actions';
import { HealthActions } from './actions/health.actions';
import { overviewFeature } from './overview.feature';

const reduce = overviewFeature.reducer;
const error = { code: RequestErrorCode.Network };
const analytics = { days: ActivityPeriod.Month, capturedAt: '2026-12-04T10:00:00Z', buckets: [] };
const health = {
  capturedAt: '2026-12-04T10:00:00Z',
  services: { mysql: ServiceHealth.Healthy, redis: ServiceHealth.Unavailable },
  uptimeSeconds: 86400,
  memory: { rssBytes: 12345, heapUsedBytes: 4321 },
};

describe('Overview request isolation', () => {
  it('drops statistics for a different date range while leaving service health in place', () => {
    const populated = reduce(
      reduce(undefined, AnalyticsActions.succeeded({ result: analytics })),
      HealthActions.succeeded({ result: health }),
    );
    const requested = reduce(populated, AnalyticsActions.requested({ days: ActivityPeriod.Week }));
    expect(requested.analytics).toBeNull();
    expect(requested.analyticsRequest.status).toBe(RequestStatus.Pending);
    expect(requested.health).toEqual(health);
  });

  it('retains the last figures for a same-period refresh but clears unusable health data', () => {
    const populated = reduce(
      reduce(undefined, AnalyticsActions.succeeded({ result: analytics })),
      HealthActions.succeeded({ result: health }),
    );
    const refreshing = reduce(
      populated,
      AnalyticsActions.requested({ days: ActivityPeriod.Month }),
    );
    const statisticsFailed = reduce(refreshing, AnalyticsActions.failed({ error }));
    const healthFailed = reduce(statisticsFailed, HealthActions.failed({ error }));
    expect(healthFailed.analytics).toEqual(analytics);
    expect(healthFailed.analyticsRequest.status).toBe(RequestStatus.Error);
    expect(healthFailed.health).toBeNull();
  });
  it('allows the two snapshots to progress independently', () => {
    const analyticsPending = reduce(
      undefined,
      AnalyticsActions.requested({ days: ActivityPeriod.Month }),
    );
    const bothPending = reduce(analyticsPending, HealthActions.requested());
    expect(bothPending.analyticsRequest.status).toBe(RequestStatus.Pending);
    expect(bothPending.healthRequest.status).toBe(RequestStatus.Pending);
    const healthReady = reduce(bothPending, HealthActions.succeeded({ result: health }));
    expect(healthReady.analyticsRequest.status).toBe(RequestStatus.Pending);
    const analyticsFailed = reduce(healthReady, AnalyticsActions.failed({ error }));
    expect(analyticsFailed.analyticsRequest.status).toBe(RequestStatus.Error);
    expect(analyticsFailed.healthRequest.status).toBe(RequestStatus.Success);
    expect(analyticsFailed.health).toEqual(health);
  });
});
