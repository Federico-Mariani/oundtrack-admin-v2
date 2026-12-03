import { inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { consumablesFeature } from '../consumables.feature';
@Injectable({ providedIn: 'root' })
export class ConsumablesStoreDataFacade {
  private readonly store = inject(Store);
  readonly items = this.store.selectSignal(consumablesFeature.selectItems);
  readonly definitions = this.store.selectSignal(consumablesFeature.selectDefinitions);
  readonly item = this.store.selectSignal(consumablesFeature.selectItem);
  readonly savedItem = this.store.selectSignal(consumablesFeature.selectSavedItem);
  readonly receipt = this.store.selectSignal(consumablesFeature.selectReceipt);
  readonly audit = this.store.selectSignal(consumablesFeature.selectAudit);
  readonly progress = this.store.selectSignal(consumablesFeature.selectProgress);
}
