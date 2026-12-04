import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { exhaustMap, takeUntil } from 'rxjs';
import { resolveRequest } from '@shared/state/request-rxjs';
import { USERS_SUPPORT_REPOSITORY } from '../../tokens/users-support-repository.token';
import { UsersGrantActions as request } from '../actions/users-grant.actions';
export const grantEffect = createEffect(
  (actions$ = inject(Actions), repository = inject(USERS_SUPPORT_REPOSITORY)) =>
    actions$.pipe(
      ofType(request.requested),
      exhaustMap((query) =>
        resolveRequest(
          repository.grant(query),
          (result) => request.succeeded({ result }),
          (error) => request.failed({ error }),
        ).pipe(takeUntil(actions$.pipe(ofType(request.reset)))),
      ),
    ),
  { functional: true },
);
