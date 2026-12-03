import { type ActionCreator, on, type ReducerTypes } from '@ngrx/store';
import {
  failedRequest,
  idleRequest,
  pendingRequest,
  succeededRequest,
} from '@shared/state/request/request-state.transitions';
import { UsersGrantActions as request } from '../actions/users-grant.actions';
import type { UsersState } from '../users.state';

export const usersGrantReducer: Array<ReducerTypes<UsersState, ReadonlyArray<ActionCreator>>> = [
  on(request.requested, (state) => ({ ...state, grantRequest: pendingRequest() })),
  on(request.succeeded, (state, { result }) => ({
    ...state,
    grant: result,
    grantRequest: succeededRequest(),
  })),
  on(request.failed, (state, { error }) => ({ ...state, grantRequest: failedRequest(error) })),
  on(request.reset, (state) => ({ ...state, grant: null, grantRequest: idleRequest() })),
];
