import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { createRequestSignals } from '@shared/state/request-signals';
import { gameplayRulesFeature } from '../gameplay-rules.feature';

@Injectable()
export class GameplayRulesStoreRequestsFacade {
  private readonly store = inject(Store);
  readonly read = createRequestSignals(
    this.store.selectSignal(gameplayRulesFeature.selectReadRequest),
  );
  readonly publish = createRequestSignals(
    this.store.selectSignal(gameplayRulesFeature.selectPublishRequest),
  );
}
