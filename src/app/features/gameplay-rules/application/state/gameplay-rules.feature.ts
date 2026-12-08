import { createFeature } from '@ngrx/store';
import { GAMEPLAY_RULES_STATE_DEFINITION } from './gameplay-rules-state-definition';
import { gameplayRulesReducer } from './gameplay-rules.reducer';

export const gameplayRulesFeature = createFeature({
  name: GAMEPLAY_RULES_STATE_DEFINITION.name,
  reducer: gameplayRulesReducer,
});
