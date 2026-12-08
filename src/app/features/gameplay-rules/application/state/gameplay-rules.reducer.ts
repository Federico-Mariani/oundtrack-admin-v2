import { createReducer } from '@ngrx/store';
import { initialGameplayRulesState } from './gameplay-rules.state';
import { gameplayRulesReadOn } from './reducers/gameplay-rules-read.reducer';
import { gameplayRulesPublishOn } from './reducers/gameplay-rules-publish.reducer';

export const gameplayRulesReducer = createReducer(
  initialGameplayRulesState,
  ...gameplayRulesReadOn,
  ...gameplayRulesPublishOn,
);
