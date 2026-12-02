import { on, type ActionCreator, type ReducerTypes } from '@ngrx/store';
import {
  idleRequest,
  pendingRequest,
  succeededRequest,
  failedRequest,
} from '@shared/state/request/request-state.transitions';
import type { ConsumablesState } from '../consumables.state';
import { CatalogActions } from '../actions/catalog.actions';
import { DefinitionsActions } from '../actions/definitions.actions';
import { DetailActions } from '../actions/detail.actions';
export const catalogTransitions: Array<
  ReducerTypes<ConsumablesState, ReadonlyArray<ActionCreator>>
> = [
  on(CatalogActions.requested, (state): ConsumablesState => ({
    ...state,
    catalogRequest: pendingRequest(),
  })),
  on(CatalogActions.succeeded, (state, { items }): ConsumablesState => ({
    ...state,
    items,
    catalogRequest: succeededRequest(),
  })),
  on(CatalogActions.failed, (state, { error }): ConsumablesState => ({
    ...state,
    catalogRequest: failedRequest(error),
  })),
  on(CatalogActions.reset, (state): ConsumablesState => ({
    ...state,
    items: [],
    catalogRequest: idleRequest(),
  })),
  on(DefinitionsActions.requested, (state): ConsumablesState => ({
    ...state,
    definitionsRequest: pendingRequest(),
  })),
  on(DefinitionsActions.succeeded, (state, { definitions }): ConsumablesState => ({
    ...state,
    definitions,
    definitionsRequest: succeededRequest(),
  })),
  on(DefinitionsActions.failed, (state, { error }): ConsumablesState => ({
    ...state,
    definitionsRequest: failedRequest(error),
  })),
  on(DefinitionsActions.reset, (state): ConsumablesState => ({
    ...state,
    definitions: null,
    definitionsRequest: idleRequest(),
  })),
  on(DetailActions.requested, (state): ConsumablesState => ({
    ...state,
    item: null,
    detailRequest: pendingRequest(),
  })),
  on(DetailActions.succeeded, (state, { item }): ConsumablesState => ({
    ...state,
    item,
    detailRequest: succeededRequest(),
  })),
  on(DetailActions.failed, (state, { error }): ConsumablesState => ({
    ...state,
    detailRequest: failedRequest(error),
  })),
  on(DetailActions.reset, (state): ConsumablesState => ({
    ...state,
    item: null,
    detailRequest: idleRequest(),
  })),
];
