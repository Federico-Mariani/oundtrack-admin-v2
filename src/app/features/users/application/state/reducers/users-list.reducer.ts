import { type ActionCreator, on, type ReducerTypes } from '@ngrx/store';
import {
  failedRequest,
  idleRequest,
  pendingRequest,
  succeededRequest,
} from '@shared/state/request/request-state.transitions';
import { UsersListActions as request } from '../actions/users-list.actions';
import type { UsersState } from '../users.state';

export const usersListReducer: Array<ReducerTypes<UsersState, ReadonlyArray<ActionCreator>>> = [
  on(request.requested, (state) => ({ ...state, listRequest: pendingRequest() })),
  on(request.succeeded, (state, { result }) => ({
    ...state,
    list: result,
    listRequest: succeededRequest(),
  })),
  on(request.failed, (state, { error }) => ({ ...state, listRequest: failedRequest(error) })),
  on(request.reset, (state) => ({ ...state, list: null, listRequest: idleRequest() })),
];
