import { type ActionCreator, on, type ReducerTypes } from '@ngrx/store';
import {
  failedRequest,
  idleRequest,
  pendingRequest,
  succeededRequest,
} from '@shared/state/request/request-state.transitions';
import { UsersRecentMatchesActions as request } from '../actions/users-recent-matches.actions';
import type { UsersState } from '../users.state';

export const usersRecentMatchesReducer: Array<
  ReducerTypes<UsersState, ReadonlyArray<ActionCreator>>
> = [
  on(request.requested, (state) => ({ ...state, recentMatchesRequest: pendingRequest() })),
  on(request.succeeded, (state, { result }) => ({
    ...state,
    recentMatches: result,
    recentMatchesRequest: succeededRequest(),
  })),
  on(request.failed, (state, { error }) => ({
    ...state,
    recentMatchesRequest: failedRequest(error),
  })),
  on(request.reset, (state) => ({
    ...state,
    recentMatches: null,
    recentMatchesRequest: idleRequest(),
  })),
];
