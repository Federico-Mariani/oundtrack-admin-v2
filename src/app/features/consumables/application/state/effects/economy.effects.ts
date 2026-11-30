import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { exhaustMap, switchMap, takeUntil } from 'rxjs';
import { resolveRequest } from '@shared/state/request-rxjs';
import { ECONOMY_OPERATIONS } from '../../tokens/economy-operations.token';
import { RefundActions } from '../actions/refund.actions';
import { ReconcileActions } from '../actions/reconcile.actions';
export const refundPurchase = createEffect(
  (actions$ = inject(Actions), repository = inject(ECONOMY_OPERATIONS)) =>
    actions$.pipe(
      ofType(RefundActions.requested),
      exhaustMap(({ command }) =>
        resolveRequest(
          repository.refund(command),
          (receipt) => RefundActions.succeeded({ receipt }),
          (error) => RefundActions.failed({ error }),
        ).pipe(takeUntil(actions$.pipe(ofType(RefundActions.reset)))),
      ),
    ),
  { functional: true },
);
export const reconcileWallet = createEffect(
  (actions$ = inject(Actions), repository = inject(ECONOMY_OPERATIONS)) =>
    actions$.pipe(
      ofType(ReconcileActions.requested),
      switchMap(({ userId }) =>
        resolveRequest(
          repository.reconcile(userId),
          (audit) => ReconcileActions.succeeded({ audit }),
          (error) => ReconcileActions.failed({ error }),
        ).pipe(takeUntil(actions$.pipe(ofType(ReconcileActions.reset)))),
      ),
    ),
  { functional: true },
);
