import { on, type ActionCreator, type ReducerTypes } from '@ngrx/store';
import {
  idleRequest,
  pendingRequest,
  succeededRequest,
  failedRequest,
} from '@shared/state/request/request-state.transitions';
import type { ConsumablesState } from '../consumables.state';
import { ChangeActions } from '../actions/change.actions';
export const catalogChangeTransitions: Array<
  ReducerTypes<ConsumablesState, ReadonlyArray<ActionCreator>>
> = [
  on(ChangeActions.requested, (state): ConsumablesState => ({
    ...state,
    savedItem: null,
    changeRequest: pendingRequest(),
  })),
  on(ChangeActions.succeeded, (state, { savedItem }): ConsumablesState => ({
    ...state,
    savedItem,
    changeRequest: succeededRequest(),
  })),
  on(ChangeActions.failed, (state, { error }): ConsumablesState => ({
    ...state,
    changeRequest: failedRequest(error),
  })),
  on(ChangeActions.reset, (state): ConsumablesState => ({
    ...state,
    savedItem: null,
    changeRequest: idleRequest(),
  })),
];
