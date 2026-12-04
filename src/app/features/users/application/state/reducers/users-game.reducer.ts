import { type ActionCreator, on, type ReducerTypes } from '@ngrx/store';
import {
  failedRequest,
  idleRequest,
  pendingRequest,
  succeededRequest,
} from '@shared/state/request/request-state.transitions';
import { UsersGameActions as request } from '../actions/users-game.actions';
import type { UsersState } from '../users.state';

export const usersGameReducer: Array<ReducerTypes<UsersState, ReadonlyArray<ActionCreator>>> = [
  on(request.requested, (state) => ({ ...state, gameRequest: pendingRequest() })),
  on(request.succeeded, (state, { result }) => ({
    ...state,
    game: result,
    gameRequest: succeededRequest(),
  })),
  on(request.failed, (state, { error }) => ({ ...state, gameRequest: failedRequest(error) })),
  on(request.reset, (state) => ({ ...state, game: null, gameRequest: idleRequest() })),
];
