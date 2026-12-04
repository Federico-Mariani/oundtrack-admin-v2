import { type ActionCreator, on, type ReducerTypes } from '@ngrx/store';
import {
  failedRequest,
  idleRequest,
  pendingRequest,
  succeededRequest,
} from '@shared/state/request/request-state.transitions';
import { UsersSetModerationActions as request } from '../actions/users-set-moderation.actions';
import type { UsersState } from '../users.state';

export const usersSetModerationReducer: Array<
  ReducerTypes<UsersState, ReadonlyArray<ActionCreator>>
> = [
  on(request.requested, (state) => ({ ...state, setModerationRequest: pendingRequest() })),
  on(request.succeeded, (state) => ({ ...state, setModerationRequest: succeededRequest() })),
  on(request.failed, (state, { error }) => ({
    ...state,
    setModerationRequest: failedRequest(error),
  })),
  on(request.reset, (state) => ({ ...state, setModerationRequest: idleRequest() })),
];
