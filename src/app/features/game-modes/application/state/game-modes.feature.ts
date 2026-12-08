import { createFeature } from '@ngrx/store';
import { GAME_MODES_STATE_DEFINITION } from './game-modes-state-definition';
import { gameModesReducer } from './game-modes.reducer';

export const gameModesFeature = createFeature({
  name: GAME_MODES_STATE_DEFINITION.name,
  reducer: gameModesReducer,
});
