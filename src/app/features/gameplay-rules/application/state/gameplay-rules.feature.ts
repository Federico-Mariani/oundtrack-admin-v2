import { createFeature, createReducer, on } from '@ngrx/store';
import type { RequestError } from '@shared/state/request/request-error';
import type { RequestState } from '@shared/state/request/request-state';
import {
  idleRequest,
  pendingRequest,
  succeededRequest,
  failedRequest,
} from '@shared/state/request/request-state.transitions';
import type { PublishedGameplayRules } from '../../domain/models/gameplay-rules.model';
import {
  PublishGameplayRulesActions,
  ReadGameplayRulesActions,
} from './actions/gameplay-rules.actions';
import { GAMEPLAY_RULES_STATE_DEFINITION } from './gameplay-rules-state-definition';

interface GameplayRulesState {
  readonly snapshot: PublishedGameplayRules | null;
  readonly readRequest: RequestState<RequestError>;
  readonly publishRequest: RequestState<RequestError>;
}

const initial: GameplayRulesState = {
  snapshot: null,
  readRequest: idleRequest(),
  publishRequest: idleRequest(),
};

export const gameplayRulesFeature = createFeature({
  name: GAMEPLAY_RULES_STATE_DEFINITION.name,
  reducer: createReducer(
    initial,
    on(ReadGameplayRulesActions.requested, (state) => ({
      ...state,
      readRequest: pendingRequest(),
    })),
    on(ReadGameplayRulesActions.succeeded, (state, { result }) => ({
      ...state,
      snapshot: result,
      readRequest: succeededRequest(),
      publishRequest: idleRequest(),
    })),
    on(ReadGameplayRulesActions.failed, (state, { error }) => ({
      ...state,
      readRequest: failedRequest(error),
    })),
    on(PublishGameplayRulesActions.requested, (state) => ({
      ...state,
      publishRequest: pendingRequest(),
    })),
    on(PublishGameplayRulesActions.succeeded, (state, { result }) => ({
      ...state,
      snapshot: result,
      publishRequest: succeededRequest(),
    })),
    on(PublishGameplayRulesActions.failed, (state, { error }) => ({
      ...state,
      publishRequest: failedRequest(error),
    })),
  ),
});
