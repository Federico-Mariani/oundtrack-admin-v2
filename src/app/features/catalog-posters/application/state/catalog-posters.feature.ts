import { createFeature } from '@ngrx/store';
import { CATALOG_POSTERS_STATE_DEFINITION } from './catalog-posters-state-definition';
import { catalogPostersReducer } from './catalog-posters.reducer';

export const catalogPostersFeature = createFeature({
  name: CATALOG_POSTERS_STATE_DEFINITION.key,
  reducer: catalogPostersReducer,
});
