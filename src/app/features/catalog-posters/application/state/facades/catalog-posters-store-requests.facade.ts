import { inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { createRequestSignals } from '@shared/state/request-signals';
import { catalogPostersFeature } from '../catalog-posters.feature';

@Injectable({ providedIn: 'root' })
export class CatalogPostersStoreRequestsFacade {
  private readonly store = inject(Store);
  readonly load = createRequestSignals(
    this.store.selectSignal(catalogPostersFeature.selectLoadRequest),
  );
  readonly select = createRequestSignals(
    this.store.selectSignal(catalogPostersFeature.selectSelectRequest),
  );
}
