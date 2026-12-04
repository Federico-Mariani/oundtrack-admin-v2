import { Actions } from '@ngrx/effects';
import type { Action } from '@ngrx/store';
import { EMPTY, of, Subject } from 'rxjs';
import type { Analytics } from '../../../domain/models/analytics.model';
import { ActivityPeriod } from '../../../domain/models/activity-period.model';
import { AnalyticsActions } from '../actions/analytics.actions';
import { HealthActions } from '../actions/health.actions';
import { analyticsEffect, healthEffect } from './overview.effects';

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
    const repository = { analytics: () => EMPTY, health: vi.fn(() => pending) };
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
});
