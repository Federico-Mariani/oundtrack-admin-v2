import { on, type ActionCreator, type ReducerTypes } from '@ngrx/store';
import {
  idleRequest,
  pendingRequest,
  succeededRequest,
  failedRequest,
} from '@shared/state/request/request-state.transitions';
import type { ConsumablesState } from '../consumables.state';
import { IconActions, iconProgressed } from '../actions/icon.actions';
export const iconTransitions: Array<ReducerTypes<ConsumablesState, ReadonlyArray<ActionCreator>>> =
  [
    on(IconActions.requested, (state): ConsumablesState => ({
      ...state,
      progress: null,
      iconRequest: pendingRequest(),
    })),
    on(IconActions.succeeded, (state, { item }): ConsumablesState => ({
      ...state,
      item,
      iconRequest: succeededRequest(),
    })),
    on(IconActions.failed, (state, { error }): ConsumablesState => ({
      ...state,
      iconRequest: failedRequest(error),
    })),
    on(IconActions.reset, (state): ConsumablesState => ({
      ...state,
      progress: null,
      iconRequest: idleRequest(),
    })),
    on(iconProgressed, (state, { progress }): ConsumablesState => ({ ...state, progress })),
  ];
