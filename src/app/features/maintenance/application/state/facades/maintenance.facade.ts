import { Injectable } from '@angular/core';
import { StoreFacade } from '@shared/state/store-facade';
import { MaintenanceStoreDataFacade } from './maintenance-store-data.facade';
import { MaintenanceStoreRequestsFacade } from './maintenance-store-requests.facade';
import { MaintenanceStoreActionsFacade } from './maintenance-store-actions.facade';

@Injectable()
export class MaintenanceFacade extends StoreFacade<
  MaintenanceStoreDataFacade,
  MaintenanceStoreRequestsFacade,
  MaintenanceStoreActionsFacade
> {
  constructor() {
    super({
      data: MaintenanceStoreDataFacade,
      requests: MaintenanceStoreRequestsFacade,
      actions: MaintenanceStoreActionsFacade,
    });
  }
}
