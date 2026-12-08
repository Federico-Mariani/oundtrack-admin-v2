import { inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { catalogPostersFeature } from '../catalog-posters.feature';

@Injectable({ providedIn: 'root' })
export class CatalogPostersStoreDataFacade {
  readonly options = inject(Store).selectSignal(catalogPostersFeature.selectOptions);
}
