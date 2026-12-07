import { Injectable } from '@angular/core';
import { StoreFacade } from '@shared/state/store-facade';
import { GameplayRulesStoreDataFacade } from './gameplay-rules-store-data.facade';
import { GameplayRulesStoreRequestsFacade } from './gameplay-rules-store-requests.facade';
import { GameplayRulesStoreActionsFacade } from './gameplay-rules-store-actions.facade';

@Injectable()
export class GameplayRulesFacade extends StoreFacade<
  GameplayRulesStoreDataFacade,
  GameplayRulesStoreRequestsFacade,
  GameplayRulesStoreActionsFacade
> {
  constructor() {
    super({
      data: GameplayRulesStoreDataFacade,
      requests: GameplayRulesStoreRequestsFacade,
      actions: GameplayRulesStoreActionsFacade,
    });
  }
}
