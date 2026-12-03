import { on, type ActionCreator, type ReducerTypes } from '@ngrx/store';
import {
  idleRequest,
  pendingRequest,
  succeededRequest,
  failedRequest,
} from '@shared/state/request/request-state.transitions';
import type { ConsumablesState } from '../consumables.state';
import { RefundActions } from '../actions/refund.actions';
import { ReconcileActions } from '../actions/reconcile.actions';
export const economyTransitions: Array<
  ReducerTypes<ConsumablesState, ReadonlyArray<ActionCreator>>
> = [
  on(RefundActions.requested, (state): ConsumablesState => ({
    ...state,
    receipt: null,
    refundRequest: pendingRequest(),
  })),
  on(RefundActions.succeeded, (state, { receipt }): ConsumablesState => ({
    ...state,
    receipt,
    refundRequest: succeededRequest(),
  })),
  on(RefundActions.failed, (state, { error }): ConsumablesState => ({
    ...state,
    refundRequest: failedRequest(error),
  })),
  on(RefundActions.reset, (state): ConsumablesState => ({
    ...state,
    receipt: null,
    refundRequest: idleRequest(),
  })),
  on(ReconcileActions.requested, (state): ConsumablesState => ({
    ...state,
    audit: null,
    reconcileRequest: pendingRequest(),
  })),
  on(ReconcileActions.succeeded, (state, { audit }): ConsumablesState => ({
    ...state,
    audit,
    reconcileRequest: succeededRequest(),
  })),
  on(ReconcileActions.failed, (state, { error }): ConsumablesState => ({
    ...state,
    reconcileRequest: failedRequest(error),
  })),
  on(ReconcileActions.reset, (state): ConsumablesState => ({
    ...state,
    audit: null,
    reconcileRequest: idleRequest(),
  })),
];
