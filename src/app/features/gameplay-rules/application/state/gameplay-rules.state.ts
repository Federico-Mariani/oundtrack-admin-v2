import type { RequestError } from '@shared/state/request/request-error';
import type { RequestState } from '@shared/state/request/request-state';
import { idleRequest } from '@shared/state/request/request-state.transitions';
import type { PublishedGameplayRules } from '../../domain/models/gameplay-rules.model';

export interface GameplayRulesState {
  readonly snapshot: PublishedGameplayRules | null;
  readonly readRequest: RequestState<RequestError>;
  readonly publishRequest: RequestState<RequestError>;
}

export const initialGameplayRulesState: GameplayRulesState = {
  snapshot: null,
  readRequest: idleRequest(),
  publishRequest: idleRequest(),
};
