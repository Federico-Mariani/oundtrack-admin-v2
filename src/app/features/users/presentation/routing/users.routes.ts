import type { Routes } from '@angular/router';
import { provideTranslocoScope } from '@jsverse/transloco';
import { USERS_TRANSLATION_SCOPE } from '../i18n/users-translations.loader';
import { USERS_PATHS } from './users.paths';

export const USERS_ROUTES: Routes = [
  {
    path: '',
    providers: [provideTranslocoScope(USERS_TRANSLATION_SCOPE)],
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () => import('../pages/users-page/users-page').then((m) => m.UsersPage),
      },
      {
        path: USERS_PATHS.detail,
        loadComponent: () =>
          import('../pages/user-detail-page/user-detail-page').then((m) => m.UserDetailPage),
      },
    ],
  },
];
