import { type ActionCreator, on, type ReducerTypes } from '@ngrx/store';
import {
  failedRequest,
  idleRequest,
  pendingRequest,
  succeededRequest,
} from '@shared/state/request/request-state.transitions';
import { isRequestPending } from '@shared/state/request/request-state.queries';
import type { PlayerHistoryQuery } from '../../queries/users-directory.query';
import { UsersSoloGamesActions as request } from '../actions/users-solo-games.actions';
import type { UsersState } from '../users.state';

function isCurrent(state: UsersState, query: PlayerHistoryQuery): boolean {
  return (
    isRequestPending(state.soloGamesRequest) &&
    state.soloGamesQuery?.id === query.id &&
    state.soloGamesQuery.before === query.before
  );
}

export const usersSoloGamesReducer: Array<ReducerTypes<UsersState, ReadonlyArray<ActionCreator>>> =
  [
    on(request.requested, (state, { id, before }) => ({
      ...state,
      soloGames: state.soloGamesQuery?.id === id ? state.soloGames : null,
      soloGamesQuery: { id, before },
      soloGamesRequest: pendingRequest(),
    })),
    on(request.succeeded, (state, { query, result }) => {
      if (!isCurrent(state, query)) return state;
      return {
        ...state,
        soloGames:
          query.before && state.soloGames
            ? { ...result, items: [...state.soloGames.items, ...result.items] }
            : result,
        soloGamesRequest: succeededRequest(),
      };
    }),
    on(request.failed, (state, { query, error }) =>
      isCurrent(state, query) ? { ...state, soloGamesRequest: failedRequest(error) } : state,
    ),
    on(request.reset, (state) => ({
      ...state,
      soloGames: null,
      soloGamesQuery: null,
      soloGamesRequest: idleRequest(),
    })),
  ];
