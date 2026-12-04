import { type ActionCreator, on, type ReducerTypes } from '@ngrx/store';
import {
  failedRequest,
  idleRequest,
  pendingRequest,
  succeededRequest,
} from '@shared/state/request/request-state.transitions';
import { UsersInventoryActions as request } from '../actions/users-inventory.actions';
import type { UsersState } from '../users.state';

export const usersInventoryReducer: Array<ReducerTypes<UsersState, ReadonlyArray<ActionCreator>>> =
  [
    on(request.requested, (state) => ({ ...state, inventoryRequest: pendingRequest() })),
    on(request.succeeded, (state, { result }) => ({
      ...state,
      inventory: result,
      inventoryRequest: succeededRequest(),
    })),
    on(request.failed, (state, { error }) => ({
      ...state,
      inventoryRequest: failedRequest(error),
    })),
    on(request.reset, (state) => ({ ...state, inventory: null, inventoryRequest: idleRequest() })),
  ];
