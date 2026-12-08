import { gameModesCreateOn } from './reducers/game-modes-create.reducer';
import { createReducer } from '@ngrx/store';
import { initialGameModesState } from './game-modes.state';
import { gameModesReadOn } from './reducers/game-modes-read.reducer';
import { gameModesSaveOn } from './reducers/game-modes-save.reducer';

export const gameModesReducer = createReducer(
  initialGameModesState,
  ...gameModesReadOn,
  ...gameModesSaveOn,
  ...gameModesCreateOn,
);
