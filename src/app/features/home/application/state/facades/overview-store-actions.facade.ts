import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import type { ActivityPeriod } from '../../../domain/models/activity-period.model';
import { AnalyticsActions } from '../actions/analytics.actions';
import { HealthActions } from '../actions/health.actions';

@Injectable()
export class OverviewStoreActionsFacade {
  private readonly store = inject(Store);

  analytics(days: ActivityPeriod): void {
    this.store.dispatch(AnalyticsActions.requested({ days }));
  }

  health(): void {
    this.store.dispatch(HealthActions.requested());
  }

  reset(): void {
    this.store.dispatch(AnalyticsActions.reset());
    this.store.dispatch(HealthActions.reset());
  }
}
