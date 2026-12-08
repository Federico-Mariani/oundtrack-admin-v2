import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { exhaustMap } from 'rxjs';
import { resolveRequest } from '@shared/state/request-rxjs';
import { GAME_MODES_REPOSITORY } from '../../tokens/game-modes-repository.token';
import { ReadGameModesActions } from '../actions/game-modes-read.actions';

export const readGameModes = createEffect(
  (actions = inject(Actions), repository = inject(GAME_MODES_REPOSITORY)) =>
    actions.pipe(
      ofType(ReadGameModesActions.requested),
      exhaustMap(() =>
        resolveRequest(
          repository.read(),
          (result) => ReadGameModesActions.succeeded({ result }),
          (error) => ReadGameModesActions.failed({ error }),
        ),
      ),
    ),
  { functional: true },
);
