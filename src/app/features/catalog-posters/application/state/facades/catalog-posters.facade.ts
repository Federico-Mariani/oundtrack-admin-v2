import { Injectable } from '@angular/core';
import { StoreFacade } from '@shared/state/store-facade';
import { CatalogPostersStoreActionsFacade } from './catalog-posters-store-actions.facade';
import { CatalogPostersStoreDataFacade } from './catalog-posters-store-data.facade';
import { CatalogPostersStoreRequestsFacade } from './catalog-posters-store-requests.facade';

@Injectable({ providedIn: 'root' })
export class CatalogPostersFacade extends StoreFacade<
  CatalogPostersStoreDataFacade,
  CatalogPostersStoreRequestsFacade,
  CatalogPostersStoreActionsFacade
> {
  constructor() {
    super({
      data: CatalogPostersStoreDataFacade,
      requests: CatalogPostersStoreRequestsFacade,
      actions: CatalogPostersStoreActionsFacade,
    });
  }
}
