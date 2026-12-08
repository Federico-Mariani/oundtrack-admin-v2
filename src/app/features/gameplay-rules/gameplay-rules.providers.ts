import { makeEnvironmentProviders, type EnvironmentProviders } from '@angular/core';
import { provideEffects } from '@ngrx/effects';
import { provideState } from '@ngrx/store';
import { GAMEPLAY_RULES_REPOSITORY } from './application/tokens/gameplay-rules-repository.token';
import { gameplayRulesFeature } from './application/state/gameplay-rules.feature';
import * as effects from './application/state/effects/gameplay-rules.effects';
import { GameplayRulesFacade } from './application/state/facades/gameplay-rules.facade';
import { GameplayRulesStoreActionsFacade } from './application/state/facades/gameplay-rules-store-actions.facade';
import { GameplayRulesStoreDataFacade } from './application/state/facades/gameplay-rules-store-data.facade';
import { GameplayRulesStoreRequestsFacade } from './application/state/facades/gameplay-rules-store-requests.facade';
import { HttpGameplayRulesRepository } from './infrastructure/repositories/http-gameplay-rules.repository';

export function provideGameplayRules(): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: GAMEPLAY_RULES_REPOSITORY, useClass: HttpGameplayRulesRepository },
    GameplayRulesFacade,
    GameplayRulesStoreActionsFacade,
    GameplayRulesStoreDataFacade,
    GameplayRulesStoreRequestsFacade,
    provideState(gameplayRulesFeature),
    provideEffects(effects),
  ]);
}
