import { type ActionCreator, on, type ReducerTypes } from '@ngrx/store';
import {
  failedRequest,
  idleRequest,
  pendingRequest,
  succeededRequest,
} from '@shared/state/request/request-state.transitions';
import { isRequestPending } from '@shared/state/request/request-state.queries';
import type { PlayerHistoryQuery } from '../../queries/users-directory.query';
import { UsersUsernameHistoryActions as request } from '../actions/users-username-history.actions';
import type { UsersState } from '../users.state';

function isCurrent(state: UsersState, query: PlayerHistoryQuery): boolean {
  return (
    isRequestPending(state.usernameHistoryRequest) &&
    state.usernameHistoryQuery?.id === query.id &&
    state.usernameHistoryQuery.before === query.before
  );
}

export const usersUsernameHistoryReducer: Array<
  ReducerTypes<UsersState, ReadonlyArray<ActionCreator>>
> = [
  on(request.requested, (state, { id, before }) => ({
    ...state,
    usernameHistory: state.usernameHistoryQuery?.id === id ? state.usernameHistory : null,
    usernameHistoryQuery: { id, before },
    usernameHistoryRequest: pendingRequest(),
  })),
  on(request.succeeded, (state, { query, result }) => {
    if (!isCurrent(state, query)) return state;
    return {
      ...state,
      usernameHistory:
        query.before && state.usernameHistory
          ? { ...result, items: [...state.usernameHistory.items, ...result.items] }
          : result,
      usernameHistoryRequest: succeededRequest(),
    };
  }),
  on(request.failed, (state, { query, error }) =>
    isCurrent(state, query) ? { ...state, usernameHistoryRequest: failedRequest(error) } : state,
  ),
  on(request.reset, (state) => ({
    ...state,
    usernameHistory: null,
    usernameHistoryQuery: null,
    usernameHistoryRequest: idleRequest(),
  })),
];
