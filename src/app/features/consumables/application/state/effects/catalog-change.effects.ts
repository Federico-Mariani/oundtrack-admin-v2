import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { exhaustMap, takeUntil } from 'rxjs';
import { resolveRequest } from '@shared/state/request-rxjs';
import { CONSUMABLES_REPOSITORY } from '../../tokens/consumables-repository.token';
import { ChangeActions } from '../actions/change.actions';
export const applyChange = createEffect(
  (actions$ = inject(Actions), repository = inject(CONSUMABLES_REPOSITORY)) =>
    actions$.pipe(
      ofType(ChangeActions.requested),
      exhaustMap(({ command }) =>
        resolveRequest(
          repository.change(command),
          (savedItem) => ChangeActions.succeeded({ savedItem }),
          (error) => ChangeActions.failed({ error }),
        ).pipe(takeUntil(actions$.pipe(ofType(ChangeActions.reset)))),
      ),
    ),
  { functional: true },
);
