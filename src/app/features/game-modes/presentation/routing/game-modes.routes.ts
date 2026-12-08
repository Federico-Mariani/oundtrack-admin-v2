import type { Routes } from '@angular/router';
import { provideTranslocoScope } from '@jsverse/transloco';
import { canLeaveGameModes } from './guards/can-leave-game-modes.guard';
import { gameModesTranslationsLoader } from '../i18n/game-modes-translations.loader';

export const GAME_MODES_ROUTES: Routes = [
  {
    path: '',
    pathMatch: 'full',
    canDeactivate: [canLeaveGameModes],
    providers: [
      provideTranslocoScope({
        scope: 'game-modes',
        alias: 'gameModes',
        loader: gameModesTranslationsLoader,
      }),
    ],
    loadComponent: () =>
      import('../pages/game-modes-page/game-modes-page').then(({ GameModesPage }) => GameModesPage),
  },
];
