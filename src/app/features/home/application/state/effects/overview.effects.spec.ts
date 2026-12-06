import { Actions } from '@ngrx/effects';
import type { Action } from '@ngrx/store';
import { EMPTY, of, Subject, throwError } from 'rxjs';
import { RequestErrorCode } from '@shared/state/request/request-error';
import { ServiceHealth } from '../../../domain/models/server-health.model';
import type { Analytics } from '../../../domain/models/analytics.model';
import { ActivityPeriod } from '../../../domain/models/activity-period.model';
import { AnalyticsActions } from '../actions/analytics.actions';
import { HealthActions } from '../actions/health.actions';
import { InfrastructureActions } from '../actions/infrastructure.actions';
import { InfrastructureStatus } from '../../../domain/models/infrastructure-status.model';
import { analyticsEffect, healthEffect, infrastructureEffect } from './overview.effects';

const oldRange: Analytics = {
  days: ActivityPeriod.Month,
  capturedAt: '2026-12-04T22:00:00Z',
  buckets: [],
};
const newRange: Analytics = { ...oldRange, days: ActivityPeriod.Week };

describe('Overview effects', () => {
  it('discards a slow response after the period changes', () => {
    const events = new Subject<Action>();
    const pending = new Subject<Analytics>();
    const repository = {
      analytics: vi.fn().mockReturnValueOnce(pending).mockReturnValueOnce(of(newRange)),
      health: () => EMPTY,
      infrastructure: () => EMPTY,
    };
    const dispatch = vi.fn();
    const subscription = analyticsEffect(new Actions(events), repository).subscribe(dispatch);

    events.next(AnalyticsActions.requested({ days: ActivityPeriod.Month }));
    events.next(AnalyticsActions.requested({ days: ActivityPeriod.Week }));
    pending.next(oldRange);
    expect(dispatch).toHaveBeenCalledExactlyOnceWith(
      AnalyticsActions.succeeded({ result: newRange }),
    );
    subscription.unsubscribe();
  });

  it('does not overlap health refreshes and cancels work when leaving the Home', () => {
    const events = new Subject<Action>();
    const pending = new Subject<never>();
    const repository = {
      analytics: () => EMPTY,
      health: vi.fn(() => pending),
      infrastructure: () => EMPTY,
    };
    const subscription = healthEffect(new Actions(events), repository).subscribe();

    events.next(HealthActions.requested());
    events.next(HealthActions.requested());
    expect(repository.health).toHaveBeenCalledTimes(1);
    expect(pending.observed).toBe(true);

    events.next(HealthActions.reset());
    expect(pending.observed).toBe(false);
    events.next(HealthActions.requested());
    expect(repository.health).toHaveBeenCalledTimes(2);
    subscription.unsubscribe();
  });
  it('surfaces the mapped analytics error and accepts a retry of the same range', () => {
    const events = new Subject<Action>();
    const error = { code: RequestErrorCode.Server, status: 503 };
    const repository = {
      analytics: vi
        .fn()
        .mockReturnValueOnce(throwError(() => error))
        .mockReturnValueOnce(of(oldRange)),
      health: () => EMPTY,
      infrastructure: () => EMPTY,
    };
    const dispatch = vi.fn();
    const subscription = analyticsEffect(new Actions(events), repository).subscribe(dispatch);

    events.next(AnalyticsActions.requested({ days: ActivityPeriod.Month }));
    expect(dispatch).toHaveBeenNthCalledWith(1, AnalyticsActions.failed({ error }));
    events.next(AnalyticsActions.requested({ days: ActivityPeriod.Month }));
    expect(dispatch).toHaveBeenNthCalledWith(2, AnalyticsActions.succeeded({ result: oldRange }));
    expect(repository.analytics).toHaveBeenCalledTimes(2);
    subscription.unsubscribe();
  });

  it('surfaces the mapped health error and accepts a retry', () => {
    const events = new Subject<Action>();
    const error = { code: RequestErrorCode.Network };
    const health = {
      capturedAt: oldRange.capturedAt,
      uptimeSeconds: 20,
      memory: { rssBytes: 1234, heapUsedBytes: 456 },
      services: { mysql: ServiceHealth.Healthy, redis: ServiceHealth.Unavailable },
    };
    const repository = {
      analytics: () => EMPTY,
      infrastructure: () => EMPTY,
      health: vi
        .fn()
        .mockReturnValueOnce(throwError(() => error))
        .mockReturnValueOnce(of(health)),
    };
    const dispatch = vi.fn();
    const subscription = healthEffect(new Actions(events), repository).subscribe(dispatch);

    events.next(HealthActions.requested());
    expect(dispatch).toHaveBeenNthCalledWith(1, HealthActions.failed({ error }));
    events.next(HealthActions.requested());
    expect(dispatch).toHaveBeenNthCalledWith(2, HealthActions.succeeded({ result: health }));
    expect(repository.health).toHaveBeenCalledTimes(2);
    subscription.unsubscribe();
  });

  it('updates and retries only infrastructure while cancelling pending requests on reset', () => {
    const events = new Subject<Action>();
    const error = { code: RequestErrorCode.Network };
    const pending = new Subject<never>();
    const result = {
      status: InfrastructureStatus.Unavailable,
      checkedAt: '2026-12-05T22:40:00.000Z',
      metrics: {
        cpu: null,
        credits: null,
        networkIn: null,
        networkOut: null,
        statusCheckFailed: null,
      },
    };
    const repository = {
      analytics: vi.fn(() => EMPTY),
      health: vi.fn(() => EMPTY),
      infrastructure: vi
        .fn()
        .mockReturnValueOnce(throwError(() => error))
        .mockReturnValueOnce(pending)
        .mockReturnValueOnce(of(result)),
    };
    const dispatch = vi.fn();
    const subscription = infrastructureEffect(new Actions(events), repository).subscribe(dispatch);
    events.next(InfrastructureActions.requested());
    expect(dispatch).toHaveBeenNthCalledWith(1, InfrastructureActions.failed({ error }));
    events.next(InfrastructureActions.requested());
    events.next(InfrastructureActions.requested());
    expect(repository.infrastructure).toHaveBeenCalledTimes(2);
    events.next(InfrastructureActions.reset());
    expect(pending.observed).toBe(false);
    events.next(InfrastructureActions.requested());
    expect(dispatch).toHaveBeenNthCalledWith(2, InfrastructureActions.succeeded({ result }));
    expect(repository.analytics).not.toHaveBeenCalled();
    expect(repository.health).not.toHaveBeenCalled();
    subscription.unsubscribe();
  });
});
