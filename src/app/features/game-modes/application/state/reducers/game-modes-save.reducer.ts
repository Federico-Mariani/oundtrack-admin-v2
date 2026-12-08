import { on } from '@ngrx/store';
import {
  failedRequest,
  idleRequest,
  pendingRequest,
  succeededRequest,
} from '@shared/state/request/request-state.transitions';
import { SaveGameModeActions } from '../actions/game-modes-save.actions';
import type { GameModesState } from '../game-modes.state';

export const gameModesSaveOn = [
  on(SaveGameModeActions.requested, (state: GameModesState): GameModesState => ({
    ...state,
    saveRequest: pendingRequest(),
  })),
  on(SaveGameModeActions.succeeded, (state: GameModesState, { result }): GameModesState => ({
    ...state,
    snapshot:
      state.snapshot?.map((mode) => {
        if (mode.id === result.id) return result;
        // The API compares and advances one shared revision for every game mode.
        return mode.revision < result.revision ? { ...mode, revision: result.revision } : mode;
      }) ?? null,
    saveRequest: succeededRequest(),
  })),
  on(SaveGameModeActions.failed, (state: GameModesState, { error }): GameModesState => ({
    ...state,
    saveRequest: failedRequest(error),
  })),
  on(SaveGameModeActions.reset, (state: GameModesState): GameModesState => ({
    ...state,
    saveRequest: idleRequest(),
  })),
];
