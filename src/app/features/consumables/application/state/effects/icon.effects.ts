import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { exhaustMap, takeUntil } from 'rxjs';
import { resolveRequest } from '@shared/state/request-rxjs';
import { CONSUMABLE_ICONS } from '../../tokens/consumable-icons.token';
import { IconActions, iconProgressed } from '../actions/icon.actions';
export const uploadIcon = createEffect(
  (actions$ = inject(Actions), repository = inject(CONSUMABLE_ICONS)) =>
    actions$.pipe(
      ofType(IconActions.requested),
      exhaustMap(({ command }) =>
        resolveRequest(
          repository.upload(command),
          (event) =>
            'phase' in event
              ? iconProgressed({ progress: event })
              : IconActions.succeeded({ item: event }),
          (error) => IconActions.failed({ error }),
        ).pipe(takeUntil(actions$.pipe(ofType(IconActions.reset)))),
      ),
    ),
  { functional: true },
);
