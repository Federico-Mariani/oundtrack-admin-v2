import { on } from '@ngrx/store';
import {
  failedRequest,
  idleRequest,
  pendingRequest,
  succeededRequest,
} from '@shared/state/request/request-state.transitions';
import { ReadGameModesActions } from '../actions/game-modes-read.actions';
import type { GameModesState } from '../game-modes.state';

export const gameModesReadOn = [
  on(ReadGameModesActions.requested, (state: GameModesState): GameModesState => ({
    ...state,
    readRequest: pendingRequest(),
  })),
  on(ReadGameModesActions.succeeded, (state: GameModesState, { result }): GameModesState => ({
    ...state,
    snapshot: result,
    readRequest: succeededRequest(),
    saveRequest: idleRequest(),
  })),
  on(ReadGameModesActions.failed, (state: GameModesState, { error }): GameModesState => ({
    ...state,
    readRequest: failedRequest(error),
  })),
  on(ReadGameModesActions.reset, (state: GameModesState): GameModesState => ({
    ...state,
    readRequest: idleRequest(),
  })),
];
