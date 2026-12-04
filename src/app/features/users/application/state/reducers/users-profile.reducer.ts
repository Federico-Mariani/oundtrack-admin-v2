import { type ActionCreator, on, type ReducerTypes } from '@ngrx/store';
import {
  failedRequest,
  idleRequest,
  pendingRequest,
  succeededRequest,
} from '@shared/state/request/request-state.transitions';
import { UsersProfileActions as request } from '../actions/users-profile.actions';
import type { UsersState } from '../users.state';

export const usersProfileReducer: Array<ReducerTypes<UsersState, ReadonlyArray<ActionCreator>>> = [
  on(request.requested, (state) => ({ ...state, profileRequest: pendingRequest() })),
  on(request.succeeded, (state, { result }) => ({
    ...state,
    profile: result,
    profileRequest: succeededRequest(),
  })),
  on(request.failed, (state, { error }) => ({ ...state, profileRequest: failedRequest(error) })),
  on(request.reset, (state) => ({ ...state, profile: null, profileRequest: idleRequest() })),
];
