import { type ActionCreator, on, type ReducerTypes } from '@ngrx/store';
import {
  failedRequest,
  idleRequest,
  pendingRequest,
  succeededRequest,
} from '@shared/state/request/request-state.transitions';
import { isRequestPending } from '@shared/state/request/request-state.queries';
import type { PlayerHistoryQuery } from '../../queries/users-directory.query';
import { UsersRecentMatchesActions as request } from '../actions/users-recent-matches.actions';
import type { UsersState } from '../users.state';

function isCurrent(state: UsersState, query: PlayerHistoryQuery): boolean {
  return (
    isRequestPending(state.recentMatchesRequest) &&
    state.recentMatchesQuery?.id === query.id &&
    state.recentMatchesQuery.before === query.before
  );
}

export const usersRecentMatchesReducer: Array<
  ReducerTypes<UsersState, ReadonlyArray<ActionCreator>>
> = [
  on(request.requested, (state, { id, before }) => ({
    ...state,
    recentMatches: state.recentMatchesQuery?.id === id ? state.recentMatches : null,
    recentMatchesQuery: { id, before },
    recentMatchesRequest: pendingRequest(),
  })),
  on(request.succeeded, (state, { query, result }) => {
    if (!isCurrent(state, query)) return state;
    return {
      ...state,
      recentMatches:
        query.before && state.recentMatches
          ? { ...result, items: [...state.recentMatches.items, ...result.items] }
          : result,
      recentMatchesRequest: succeededRequest(),
    };
  }),
  on(request.failed, (state, { query, error }) =>
    isCurrent(state, query) ? { ...state, recentMatchesRequest: failedRequest(error) } : state,
  ),
  on(request.reset, (state) => ({
    ...state,
    recentMatches: null,
    recentMatchesQuery: null,
    recentMatchesRequest: idleRequest(),
  })),
];
