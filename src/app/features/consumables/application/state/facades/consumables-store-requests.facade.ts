import { inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { consumablesFeature } from '../consumables.feature';
import { createRequestSignals } from '@shared/state/request-signals';
@Injectable({ providedIn: 'root' })
export class ConsumablesStoreRequestsFacade {
  private readonly store = inject(Store);
  readonly catalog = createRequestSignals(
    this.store.selectSignal(consumablesFeature.selectCatalogRequest),
  );
  readonly definitions = createRequestSignals(
    this.store.selectSignal(consumablesFeature.selectDefinitionsRequest),
  );
  readonly detail = createRequestSignals(
    this.store.selectSignal(consumablesFeature.selectDetailRequest),
  );
  readonly change = createRequestSignals(
    this.store.selectSignal(consumablesFeature.selectChangeRequest),
  );
  readonly icon = createRequestSignals(
    this.store.selectSignal(consumablesFeature.selectIconRequest),
  );
  readonly refund = createRequestSignals(
    this.store.selectSignal(consumablesFeature.selectRefundRequest),
  );
  readonly reconcile = createRequestSignals(
    this.store.selectSignal(consumablesFeature.selectReconcileRequest),
  );
}
