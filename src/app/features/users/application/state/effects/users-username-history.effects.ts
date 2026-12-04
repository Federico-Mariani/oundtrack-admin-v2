import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { switchMap, takeUntil } from 'rxjs';
import { resolveRequest } from '@shared/state/request-rxjs';
import { USERS_SUPPORT_REPOSITORY } from '../../tokens/users-support-repository.token';
import { UsersUsernameHistoryActions as request } from '../actions/users-username-history.actions';
export const usernameHistoryEffect = createEffect(
  (actions$ = inject(Actions), repository = inject(USERS_SUPPORT_REPOSITORY)) =>
    actions$.pipe(
      ofType(request.requested),
      switchMap(({ id, before }) =>
        resolveRequest(
          repository.usernameHistory({ id, before }),
          (result) => request.succeeded({ query: { id, before }, result }),
          (error) => request.failed({ query: { id, before }, error }),
        ).pipe(takeUntil(actions$.pipe(ofType(request.reset)))),
      ),
    ),
  { functional: true },
);
