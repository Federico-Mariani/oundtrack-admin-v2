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
  readonly update = createRequestSignals(
    this.store.selectSignal(maintenanceFeature.selectUpdateRequest),
  );
}
