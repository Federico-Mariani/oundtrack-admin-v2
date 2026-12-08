import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { exhaustMap } from 'rxjs';
import { resolveRequest } from '@shared/state/request-rxjs';
import { GAME_MODES_REPOSITORY } from '../../tokens/game-modes-repository.token';
import { CreateGameModeActions } from '../actions/game-modes-create.actions';

export const createGameMode = createEffect(
  (actions = inject(Actions), repository = inject(GAME_MODES_REPOSITORY)) =>
    actions.pipe(
      ofType(CreateGameModeActions.requested),
      exhaustMap(({ command }) =>
        resolveRequest(
          repository.create(command),
          (result) => CreateGameModeActions.succeeded({ result }),
          (error) => CreateGameModeActions.failed({ error }),
        ),
      ),
    ),
  { functional: true },
);
