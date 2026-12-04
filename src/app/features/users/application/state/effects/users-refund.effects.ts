import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { exhaustMap, takeUntil } from 'rxjs';
import { resolveRequest } from '@shared/state/request-rxjs';
import type { UsersSupportRepositoryPort } from '../../ports/users-support-repository.port';
import { USERS_SUPPORT_REPOSITORY } from '../../tokens/users-support-repository.token';
import { UsersRefundActions } from '../actions/users-refund.actions';
export const refundPurchase = createEffect(
  (
    actions$ = inject(Actions),
    repository: Pick<UsersSupportRepositoryPort, 'refund'> = inject(USERS_SUPPORT_REPOSITORY),
  ) =>
    actions$.pipe(
      ofType(UsersRefundActions.requested),
      exhaustMap(({ command }) =>
        resolveRequest(
          repository.refund(command),
          (receipt) => UsersRefundActions.succeeded({ receipt }),
          (error) => UsersRefundActions.failed({ error }),
        ).pipe(takeUntil(actions$.pipe(ofType(UsersRefundActions.reset)))),
      ),
    ),
  { functional: true },
);
