import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { gameplayRulesFeature } from '../gameplay-rules.feature';

@Injectable()
export class GameplayRulesStoreDataFacade {
  readonly snapshot = inject(Store).selectSignal(gameplayRulesFeature.selectSnapshot);
}
