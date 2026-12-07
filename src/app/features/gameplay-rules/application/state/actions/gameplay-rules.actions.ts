import {
  createEmptyRequestActions,
  createRequestActions,
} from '@shared/state/ngrx/create-request-actions';
import type { RequestError } from '@shared/state/request/request-error';
import type { PublishedGameplayRules } from '../../../domain/models/gameplay-rules.model';
import type { PublishGameplayRulesCommand } from '../../commands/publish-gameplay-rules.command';
import {
  GAMEPLAY_RULES_STATE_DEFINITION,
  GameplayRulesOperation,
} from '../gameplay-rules-state-definition';

interface Success {
  readonly result: PublishedGameplayRules;
}
interface Failure {
  readonly error: RequestError;
}

export const ReadGameplayRulesActions = createEmptyRequestActions<Success, Failure>(
  GAMEPLAY_RULES_STATE_DEFINITION.source,
  GameplayRulesOperation.Read,
);
export const PublishGameplayRulesActions = createRequestActions<
  { readonly command: PublishGameplayRulesCommand },
  Success,
  Failure
>(GAMEPLAY_RULES_STATE_DEFINITION.source, GameplayRulesOperation.Publish);
