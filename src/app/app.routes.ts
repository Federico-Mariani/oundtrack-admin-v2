import { GAME_MODES_PATHS, loadGameModesRoutes } from '@features/game-modes';
import { MAINTENANCE_PATHS, loadMaintenanceRoutes } from '@features/maintenance';
import { GAMEPLAY_RULES_PATHS, loadGameplayRulesRoutes } from '@features/gameplay-rules';
import { loadHomeRoutes } from '@features/home';
import { CONSUMABLES_PATHS, loadConsumablesRoutes } from '@features/consumables';
import { USERS_PATHS, loadUsersRoutes } from '@features/users';
import { AVATARS_PATHS } from '@features/avatars';
import type { Routes } from '@angular/router';
import { AUTH_PATHS, authGuard } from '@features/auth';
import { MOVIES_PATHS } from '@features/movies';
import { GAME_CATEGORIES_PATHS } from '@features/game-categories';
import { TV_SERIES_PATHS } from '@features/tv-series';

export const routes: Routes = [
  {
    path: AUTH_PATHS.root,
    loadChildren: () => import('@features/auth').then(({ AUTH_ROUTES }) => AUTH_ROUTES),
  },

  {
    path: '',
    canActivateChild: [authGuard],
    loadComponent: () =>
      import('./presentation/layouts/default-layout/default-layout').then(
        ({ DefaultLayout }) => DefaultLayout,
      ),
    children: [
      {
        path: CONSUMABLES_PATHS.root,
        loadChildren: loadConsumablesRoutes,
      },
      { path: GAME_MODES_PATHS.root, loadChildren: loadGameModesRoutes },
      { path: GAMEPLAY_RULES_PATHS.root, loadChildren: loadGameplayRulesRoutes },
      { path: MAINTENANCE_PATHS.root, loadChildren: loadMaintenanceRoutes },
      { path: USERS_PATHS.root, loadChildren: loadUsersRoutes },
      {
        path: AVATARS_PATHS.root,
        loadChildren: () => import('@features/avatars').then((m) => m.AVATARS_ROUTES),
      },
      {
        path: '',
        pathMatch: 'full',
        loadChildren: loadHomeRoutes,
      },
      {
        path: GAME_CATEGORIES_PATHS.root,
        loadChildren: () =>
          import('@features/game-categories').then(
            ({ GAME_CATEGORIES_ROUTES }) => GAME_CATEGORIES_ROUTES,
          ),
      },
      {
        path: MOVIES_PATHS.root,
        loadChildren: () => import('@features/movies').then(({ MOVIES_ROUTES }) => MOVIES_ROUTES),
      },
      {
        path: TV_SERIES_PATHS.root,
        loadChildren: () =>
          import('@features/tv-series').then(({ TV_SERIES_ROUTES }) => TV_SERIES_ROUTES),
      },
    ],
  },

  {
    path: '**',
    redirectTo: '',
  },
];
