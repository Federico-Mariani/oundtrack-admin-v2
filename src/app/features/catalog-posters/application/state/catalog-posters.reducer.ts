import { createReducer } from '@ngrx/store';
import { type CatalogPostersState, initialCatalogPostersState } from './catalog-posters.state';
import { catalogPostersLoadOn } from './reducers/catalog-posters-load.reducer';
import { catalogPostersSelectOn } from './reducers/catalog-posters-select.reducer';

export const catalogPostersReducer = createReducer<CatalogPostersState>(
  initialCatalogPostersState,
  ...catalogPostersLoadOn,
  ...catalogPostersSelectOn,
);
