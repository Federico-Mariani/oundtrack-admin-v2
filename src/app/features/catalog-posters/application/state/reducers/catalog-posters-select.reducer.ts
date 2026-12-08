import { on } from '@ngrx/store';
import {
  failedRequest,
  idleRequest,
  pendingRequest,
  succeededRequest,
} from '@shared/state/request/request-state.transitions';
import { CatalogPostersSelectActions } from '../actions/catalog-posters-select.actions';
import type { CatalogPostersState } from '../catalog-posters.state';

export const catalogPostersSelectOn = [
  on(CatalogPostersSelectActions.requested, (state: CatalogPostersState): CatalogPostersState => ({
    ...state,
    selectRequest: pendingRequest(),
  })),
  on(CatalogPostersSelectActions.succeeded, (state: CatalogPostersState): CatalogPostersState => ({
    ...state,
    selectRequest: succeededRequest(),
  })),
  on(
    CatalogPostersSelectActions.failed,
    (state: CatalogPostersState, { error }): CatalogPostersState => ({
      ...state,
      selectRequest: failedRequest(error),
    }),
  ),
  on(CatalogPostersSelectActions.reset, (state: CatalogPostersState): CatalogPostersState => ({
    ...state,
    selectRequest: idleRequest(),
  })),
];
