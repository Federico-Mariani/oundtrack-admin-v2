import { on } from '@ngrx/store';
import {
  failedRequest,
  idleRequest,
  pendingRequest,
  succeededRequest,
} from '@shared/state/request/request-state.transitions';
import { ReadGameplayRulesActions } from '../actions/gameplay-rules-read.actions';
import type { GameplayRulesState } from '../gameplay-rules.state';

export const gameplayRulesReadOn = [
  on(ReadGameplayRulesActions.requested, (state: GameplayRulesState): GameplayRulesState => ({
    ...state,
    readRequest: pendingRequest(),
  })),
  on(
    ReadGameplayRulesActions.succeeded,
    (state: GameplayRulesState, { result }): GameplayRulesState => ({
      ...state,
      snapshot: result,
      readRequest: succeededRequest(),
      publishRequest: idleRequest(),
    }),
  ),
  on(
    ReadGameplayRulesActions.failed,
    (state: GameplayRulesState, { error }): GameplayRulesState => ({
      ...state,
      readRequest: failedRequest(error),
    }),
  ),
  on(ReadGameplayRulesActions.reset, (state: GameplayRulesState): GameplayRulesState => ({
    ...state,
    readRequest: idleRequest(),
  })),
];
