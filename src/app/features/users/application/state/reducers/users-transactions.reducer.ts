import { type ActionCreator, on, type ReducerTypes } from '@ngrx/store';
import {
  failedRequest,
  idleRequest,
  pendingRequest,
  succeededRequest,
} from '@shared/state/request/request-state.transitions';
import { UsersTransactionsActions as request } from '../actions/users-transactions.actions';
import type { UsersState } from '../users.state';

export const usersTransactionsReducer: Array<
  ReducerTypes<UsersState, ReadonlyArray<ActionCreator>>
> = [
  on(request.requested, (state) => ({ ...state, transactionsRequest: pendingRequest() })),
  on(request.succeeded, (state, { result, append }) => ({
    ...state,
    transactions:
      append && state.transactions
        ? { ...result, items: [...state.transactions.items, ...result.items] }
        : result,
    transactionsRequest: succeededRequest(),
  })),
  on(request.failed, (state, { error }) => ({
    ...state,
    transactionsRequest: failedRequest(error),
  })),
  on(request.reset, (state) => ({
    ...state,
    transactions: null,
    transactionsRequest: idleRequest(),
  })),
];
