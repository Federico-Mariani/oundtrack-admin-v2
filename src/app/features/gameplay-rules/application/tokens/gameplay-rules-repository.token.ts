import { InjectionToken } from '@angular/core';
import type { GameplayRulesRepositoryPort } from '../ports/gameplay-rules-repository.port';

export const GAMEPLAY_RULES_REPOSITORY = new InjectionToken<GameplayRulesRepositoryPort>(
  'GAMEPLAY_RULES_REPOSITORY',
);
