import type { Routes } from '@angular/router';
import { provideTranslocoScope } from '@jsverse/transloco';
import { maintenanceTranslationsLoader } from '../i18n/maintenance-translations.loader';

export const MAINTENANCE_ROUTES: Routes = [
  {
    path: '',
    pathMatch: 'full',
    providers: [
      provideTranslocoScope({
        scope: 'maintenance',
        loader: maintenanceTranslationsLoader,
      }),
    ],
    loadComponent: () =>
      import('../pages/maintenance-page/maintenance-page').then(
        ({ MaintenancePage }) => MaintenancePage,
      ),
  },
];
