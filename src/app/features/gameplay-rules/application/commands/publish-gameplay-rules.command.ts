import type { GameplayRules } from '../../domain/models/gameplay-rules.model';

export interface PublishGameplayRulesCommand extends GameplayRules {
  readonly expectedRevision: number;
}
