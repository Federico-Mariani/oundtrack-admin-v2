import { createRequestActions } from '@shared/state/ngrx/create-request-actions';
import type { RequestError } from '@shared/state/request/request-error';
import type { PublishedGameplayRules } from '../../../domain/models/gameplay-rules.model';
import type { PublishGameplayRulesCommand } from '../../commands/publish-gameplay-rules.command';
import { GAMEPLAY_RULES_STATE_DEFINITION } from '../gameplay-rules-state-definition';
import { GameplayRulesOperation } from '../gameplay-rules-request-operation';

export const PublishGameplayRulesActions = createRequestActions<
  { readonly command: PublishGameplayRulesCommand },
  { readonly result: PublishedGameplayRules },
  { readonly error: RequestError }
>(
  GAMEPLAY_RULES_STATE_DEFINITION.source,
  GameplayRulesOperation.Publish,
);
