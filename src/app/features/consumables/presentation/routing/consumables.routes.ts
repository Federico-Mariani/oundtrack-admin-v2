import type { Routes } from '@angular/router';
import { provideTranslocoScope } from '@jsverse/transloco';
import { consumablesTranslationsLoader } from '../i18n/consumables-translations.loader';
import { CONSUMABLES_PATHS } from './consumables.paths';
export const CONSUMABLES_ROUTES: Routes = [
  {
    path: '',
    providers: [
      provideTranslocoScope({ scope: 'consumables', loader: consumablesTranslationsLoader }),
    ],
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () =>
          import('../pages/consumables-page/consumables-page').then((m) => m.ConsumablesPage),
      },
      {
        path: CONSUMABLES_PATHS.operations,
        loadComponent: () =>
          import('../pages/economy-operations-page/economy-operations-page').then(
            (m) => m.EconomyOperationsPage,
          ),
      },
    ],
  },
];
