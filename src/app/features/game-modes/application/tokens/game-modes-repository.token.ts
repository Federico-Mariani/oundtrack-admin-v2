import { InjectionToken } from '@angular/core';
import type { GameModesRepositoryPort } from '../ports/game-modes-repository.port';

export const GAME_MODES_REPOSITORY = new InjectionToken<GameModesRepositoryPort>(
  'GAME_MODES_REPOSITORY',
);
