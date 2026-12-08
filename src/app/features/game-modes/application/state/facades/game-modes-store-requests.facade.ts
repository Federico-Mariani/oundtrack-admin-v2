import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { createRequestSignals } from '@shared/state/request-signals';
import { gameModesFeature } from '../game-modes.feature';

@Injectable()
export class GameModesStoreRequestsFacade {
  private readonly store = inject(Store);
  readonly read = createRequestSignals(this.store.selectSignal(gameModesFeature.selectReadRequest));
  readonly create = createRequestSignals(
    this.store.selectSignal(gameModesFeature.selectCreateRequest),
  );
  readonly save = createRequestSignals(this.store.selectSignal(gameModesFeature.selectSaveRequest));
}
