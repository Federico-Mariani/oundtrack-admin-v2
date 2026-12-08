import { on } from '@ngrx/store';
import {
  failedRequest,
  idleRequest,
  pendingRequest,
  succeededRequest,
} from '@shared/state/request/request-state.transitions';
import { CatalogPostersLoadActions } from '../actions/catalog-posters-load.actions';
import type { CatalogPostersState } from '../catalog-posters.state';

export const catalogPostersLoadOn = [
  on(CatalogPostersLoadActions.requested, (state: CatalogPostersState): CatalogPostersState => ({
    ...state,
    options: null,
    loadRequest: pendingRequest(),
  })),
  on(
    CatalogPostersLoadActions.succeeded,
    (state: CatalogPostersState, { options }): CatalogPostersState => ({
      ...state,
      options,
      loadRequest: succeededRequest(),
    }),
  ),
  on(
    CatalogPostersLoadActions.failed,
    (state: CatalogPostersState, { error }): CatalogPostersState => ({
      ...state,
      loadRequest: failedRequest(error),
    }),
  ),
  on(CatalogPostersLoadActions.reset, (state: CatalogPostersState): CatalogPostersState => ({
    ...state,
    options: null,
    loadRequest: idleRequest(),
  })),
];
