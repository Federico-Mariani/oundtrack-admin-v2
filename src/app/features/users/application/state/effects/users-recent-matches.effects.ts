import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { switchMap, takeUntil } from 'rxjs';
import { resolveRequest } from '@shared/state/request-rxjs';
import { USERS_SUPPORT_REPOSITORY } from '../../tokens/users-support-repository.token';
import { UsersRecentMatchesActions as request } from '../actions/users-recent-matches.actions';
export const recentMatchesEffect = createEffect(
  (actions$ = inject(Actions), repository = inject(USERS_SUPPORT_REPOSITORY)) =>
    actions$.pipe(
      ofType(request.requested),
      switchMap(({ id, before }) =>
        resolveRequest(
          repository.recentMatches({ id, before }),
          (result) => request.succeeded({ query: { id, before }, result }),
          (error) => request.failed({ query: { id, before }, error }),
        ).pipe(takeUntil(actions$.pipe(ofType(request.reset)))),
      ),
    ),
  { functional: true },
);
