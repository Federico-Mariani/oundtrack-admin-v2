import { type ActionCreator, on, type ReducerTypes } from '@ngrx/store';
import {
  failedRequest,
  idleRequest,
  pendingRequest,
  succeededRequest,
} from '@shared/state/request/request-state.transitions';
import { UsersEconomyActions as request } from '../actions/users-economy.actions';
import type { UsersState } from '../users.state';

export const usersEconomyReducer: Array<ReducerTypes<UsersState, ReadonlyArray<ActionCreator>>> = [
  on(request.requested, (state) => ({ ...state, economyRequest: pendingRequest() })),
  on(request.succeeded, (state, { result }) => ({
    ...state,
    economy: result,
    economyRequest: succeededRequest(),
  })),
  on(request.failed, (state, { error }) => ({ ...state, economyRequest: failedRequest(error) })),
  on(request.reset, (state) => ({ ...state, economy: null, economyRequest: idleRequest() })),
];
