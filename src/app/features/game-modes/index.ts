import type { Routes } from '@angular/router';
export { GAME_MODES_PATHS } from './presentation/routing/game-modes.paths';
export { GAME_MODES_NAVIGATION } from './presentation/routing/game-modes.navigation';

export async function loadGameModesRoutes(): Promise<Routes> {
  const [{ provideGameModes }, { GAME_MODES_ROUTES }] = await Promise.all([
    import('./game-modes.providers'),
    import('./presentation/routing/game-modes.routes'),
  ]);
  return [{ path: '', providers: [provideGameModes()], children: GAME_MODES_ROUTES }];
}
