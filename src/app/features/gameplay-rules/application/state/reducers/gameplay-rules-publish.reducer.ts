import { on } from '@ngrx/store';
import {
  failedRequest,
  idleRequest,
  pendingRequest,
  succeededRequest,
} from '@shared/state/request/request-state.transitions';
import { PublishGameplayRulesActions } from '../actions/gameplay-rules-publish.actions';
import type { GameplayRulesState } from '../gameplay-rules.state';

export const gameplayRulesPublishOn = [
  on(PublishGameplayRulesActions.requested, (state: GameplayRulesState): GameplayRulesState => ({
    ...state,
    publishRequest: pendingRequest(),
  })),
  on(
    PublishGameplayRulesActions.succeeded,
    (state: GameplayRulesState, { result }): GameplayRulesState => ({
      ...state,
      snapshot: result,
      publishRequest: succeededRequest(),
    }),
  ),
  on(
    PublishGameplayRulesActions.failed,
    (state: GameplayRulesState, { error }): GameplayRulesState => ({
      ...state,
      publishRequest: failedRequest(error),
    }),
  ),
  on(PublishGameplayRulesActions.reset, (state: GameplayRulesState): GameplayRulesState => ({
    ...state,
    publishRequest: idleRequest(),
  })),
];
