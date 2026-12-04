import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { switchMap, takeUntil } from 'rxjs';
import { resolveRequest } from '@shared/state/request-rxjs';
import { USERS_SUPPORT_REPOSITORY } from '../../tokens/users-support-repository.token';
import { UsersModerationActions as request } from '../actions/users-moderation.actions';

export const moderationEffect = createEffect(
  (actions$ = inject(Actions), repository = inject(USERS_SUPPORT_REPOSITORY)) =>
    actions$.pipe(
      ofType(request.requested),
      switchMap(({ id, before }) =>
        resolveRequest(
          repository.moderation({ id, before }),
          (result) => request.succeeded({ result, append: before !== undefined }),
          (error) => request.failed({ error }),
        ).pipe(takeUntil(actions$.pipe(ofType(request.reset)))),
      ),
    ),
  { functional: true },
);
