import { on } from '@ngrx/store';
import {
  failedRequest,
  idleRequest,
  pendingRequest,
  succeededRequest,
} from '@shared/state/request/request-state.transitions';
import { CreateGameModeActions } from '../actions/game-modes-create.actions';
import type { GameModesState } from '../game-modes.state';

export const gameModesCreateOn = [
  on(CreateGameModeActions.requested, (state: GameModesState): GameModesState => ({
    ...state,
    created: null,
    createRequest: pendingRequest(),
  })),
  on(CreateGameModeActions.succeeded, (state: GameModesState, { result }): GameModesState => ({
    ...state,
    snapshot: [...(state.snapshot ?? []).filter(({ id }) => id !== result.id), result],
    created: result,
    createRequest: succeededRequest(),
  })),
  on(CreateGameModeActions.failed, (state: GameModesState, { error }): GameModesState => ({
    ...state,
    createRequest: failedRequest(error),
  })),
  on(CreateGameModeActions.reset, (state: GameModesState): GameModesState => ({
    ...state,
    created: null,
    createRequest: idleRequest(),
  })),
];
