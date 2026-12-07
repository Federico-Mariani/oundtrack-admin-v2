import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { createRequestSignals } from '@shared/state/request-signals';
import { maintenanceFeature } from '../maintenance.feature';

@Injectable()
export class MaintenanceStoreRequestsFacade {
  private readonly store = inject(Store);
  readonly read = createRequestSignals(
    this.store.selectSignal(maintenanceFeature.selectReadRequest),
  );
  readonly poll = createRequestSignals(
    this.store.selectSignal(maintenanceFeature.selectPollRequest),
  );
  readonly update = createRequestSignals(
    this.store.selectSignal(maintenanceFeature.selectUpdateRequest),
  );
}
