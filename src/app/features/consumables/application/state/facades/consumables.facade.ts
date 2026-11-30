import { Injectable } from '@angular/core';
import { StoreFacade } from '@shared/state/store-facade';
import { ConsumablesStoreDataFacade } from './consumables-store-data.facade';
import { ConsumablesStoreRequestsFacade } from './consumables-store-requests.facade';
import { ConsumablesStoreActionsFacade } from './consumables-store-actions.facade';
@Injectable({ providedIn: 'root' })
export class ConsumablesFacade extends StoreFacade<
  ConsumablesStoreDataFacade,
  ConsumablesStoreRequestsFacade,
  ConsumablesStoreActionsFacade
> {
  constructor() {
    super({
      data: ConsumablesStoreDataFacade,
      requests: ConsumablesStoreRequestsFacade,
      actions: ConsumablesStoreActionsFacade,
    });
  }
}
