import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { gameModesFeature } from '../game-modes.feature';

@Injectable()
export class GameModesStoreDataFacade {
  readonly created = inject(Store).selectSignal(gameModesFeature.selectCreated);
  readonly snapshot = inject(Store).selectSignal(gameModesFeature.selectSnapshot);
}
