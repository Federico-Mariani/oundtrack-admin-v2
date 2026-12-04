import type { Routes } from '@angular/router';
import { provideTranslocoScope } from '@jsverse/transloco';
import { consumablesTranslationsLoader } from '../i18n/consumables-translations.loader';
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
    ],
  },
];
