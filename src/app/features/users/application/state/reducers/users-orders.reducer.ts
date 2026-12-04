import { type ActionCreator, on, type ReducerTypes } from '@ngrx/store';
import {
  failedRequest,
  idleRequest,
  pendingRequest,
  succeededRequest,
} from '@shared/state/request/request-state.transitions';
import { UsersOrdersActions as request } from '../actions/users-orders.actions';
import type { UsersState } from '../users.state';

export const usersOrdersReducer: Array<ReducerTypes<UsersState, ReadonlyArray<ActionCreator>>> = [
  on(request.requested, (state) => ({ ...state, ordersRequest: pendingRequest() })),
  on(request.succeeded, (state, { result, append }) => ({
    ...state,
    orders:
      append && state.orders
        ? { ...result, items: [...state.orders.items, ...result.items] }
        : result,
    ordersRequest: succeededRequest(),
  })),
  on(request.failed, (state, { error }) => ({ ...state, ordersRequest: failedRequest(error) })),
  on(request.reset, (state) => ({ ...state, orders: null, ordersRequest: idleRequest() })),
];
