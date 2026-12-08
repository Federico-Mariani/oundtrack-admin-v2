import { GameModeInfoUpload } from './infrastructure/services/game-mode-info-upload.service';
import { makeEnvironmentProviders, type EnvironmentProviders } from '@angular/core';
import { provideEffects } from '@ngrx/effects';
import { provideState } from '@ngrx/store';
import { GAME_MODES_REPOSITORY } from './application/tokens/game-modes-repository.token';
import { gameModesFeature } from './application/state/game-modes.feature';
import * as effects from './application/state/effects/game-modes.effects';
import { GameModesFacade } from './application/state/facades/game-modes.facade';
import { GameModesStoreActionsFacade } from './application/state/facades/game-modes-store-actions.facade';
import { GameModesStoreDataFacade } from './application/state/facades/game-modes-store-data.facade';
import { GameModesStoreRequestsFacade } from './application/state/facades/game-modes-store-requests.facade';
import { HttpGameModesRepository } from './infrastructure/repositories/http-game-modes.repository';

export function provideGameModes(): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: GAME_MODES_REPOSITORY, useClass: HttpGameModesRepository },
    GameModeInfoUpload,
    GameModesFacade,
    GameModesStoreActionsFacade,
    GameModesStoreDataFacade,
    GameModesStoreRequestsFacade,
    provideState(gameModesFeature),
    provideEffects(effects),
  ]);
}
