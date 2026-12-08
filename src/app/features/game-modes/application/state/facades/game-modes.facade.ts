import { Injectable } from '@angular/core';
import { StoreFacade } from '@shared/state/store-facade';
import { GameModesStoreDataFacade } from './game-modes-store-data.facade';
import { GameModesStoreRequestsFacade } from './game-modes-store-requests.facade';
import { GameModesStoreActionsFacade } from './game-modes-store-actions.facade';

@Injectable()
export class GameModesFacade extends StoreFacade<
  GameModesStoreDataFacade,
  GameModesStoreRequestsFacade,
  GameModesStoreActionsFacade
> {
  constructor() {
    super({
      data: GameModesStoreDataFacade,
      requests: GameModesStoreRequestsFacade,
      actions: GameModesStoreActionsFacade,
    });
  }
}
