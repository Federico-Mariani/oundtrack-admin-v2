import { on, type ActionCreator, type ReducerTypes } from '@ngrx/store';
import {
  idleRequest,
  pendingRequest,
  succeededRequest,
  failedRequest,
} from '@shared/state/request/request-state.transitions';
import type { UsersState } from '../users.state';
import { UsersRefundActions } from '../actions/users-refund.actions';
export const usersRefundReducer: Array<ReducerTypes<UsersState, ReadonlyArray<ActionCreator>>> = [
  on(UsersRefundActions.requested, (state): UsersState => ({
    ...state,
    receipt: null,
    refundRequest: pendingRequest(),
  })),
  on(UsersRefundActions.succeeded, (state, { receipt }): UsersState => ({
    ...state,
    receipt,
    refundRequest: succeededRequest(),
  })),
  on(UsersRefundActions.failed, (state, { error }): UsersState => ({
    ...state,
    refundRequest: failedRequest(error),
  })),
  on(UsersRefundActions.reset, (state): UsersState => ({
    ...state,
    receipt: null,
    refundRequest: idleRequest(),
  })),
];
