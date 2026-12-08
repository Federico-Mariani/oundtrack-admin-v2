import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { exhaustMap } from 'rxjs';
import { resolveRequest } from '@shared/state/request-rxjs';
import { GAME_MODES_REPOSITORY } from '../../tokens/game-modes-repository.token';
import { SaveGameModeActions } from '../actions/game-modes-save.actions';

export const saveGameMode = createEffect(
  (actions = inject(Actions), repository = inject(GAME_MODES_REPOSITORY)) =>
    actions.pipe(
      ofType(SaveGameModeActions.requested),
      exhaustMap(({ command }) =>
        resolveRequest(
          repository.save(command),
          (result) => SaveGameModeActions.succeeded({ result }),
          (error) => SaveGameModeActions.failed({ error }),
        ),
      ),
    ),
  { functional: true },
);
