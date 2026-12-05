import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { overviewFeature } from '../overview.feature';

@Injectable()
export class OverviewStoreDataFacade {
  private readonly store = inject(Store);
  readonly days = this.store.selectSignal(overviewFeature.selectDays);
  readonly analytics = this.store.selectSignal(overviewFeature.selectAnalytics);
  readonly infrastructure = this.store.selectSignal(overviewFeature.selectInfrastructure);
  readonly health = this.store.selectSignal(overviewFeature.selectHealth);
}
