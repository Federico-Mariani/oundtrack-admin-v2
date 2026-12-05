import { Injectable } from '@angular/core';
import { StoreFacade } from '@shared/state/store-facade';
import { OverviewStoreActionsFacade } from './overview-store-actions.facade';
import { OverviewStoreDataFacade } from './overview-store-data.facade';
import { OverviewStoreRequestsFacade } from './overview-store-requests.facade';

@Injectable()
export class OverviewFacade extends StoreFacade<
  OverviewStoreDataFacade,
  OverviewStoreRequestsFacade,
  OverviewStoreActionsFacade
> {
  constructor() {
    super({
      data: OverviewStoreDataFacade,
      requests: OverviewStoreRequestsFacade,
      actions: OverviewStoreActionsFacade,
    });
  }
}
