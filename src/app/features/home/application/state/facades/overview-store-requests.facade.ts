import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { createRequestSignals } from '@shared/state/request-signals';
import { overviewFeature } from '../overview.feature';

@Injectable()
export class OverviewStoreRequestsFacade {
  private readonly store = inject(Store);
  readonly analytics = createRequestSignals(
    this.store.selectSignal(overviewFeature.selectAnalyticsRequest),
  );
  readonly infrastructure = createRequestSignals(
    this.store.selectSignal(overviewFeature.selectInfrastructureRequest),
  );
  readonly health = createRequestSignals(
    this.store.selectSignal(overviewFeature.selectHealthRequest),
  );
}
