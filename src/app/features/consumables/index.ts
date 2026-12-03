import type { Routes } from '@angular/router';
export { CONSUMABLES_PATHS } from './presentation/routing/consumables.paths';
export { CONSUMABLES_NAVIGATION } from './presentation/routing/consumables.navigation';

export async function loadConsumablesRoutes(): Promise<Routes> {
  const [{ provideConsumables }, { CONSUMABLES_ROUTES }] = await Promise.all([
    import('./consumables.providers'),
    import('./presentation/routing/consumables.routes'),
  ]);
  return [{ path: '', providers: [provideConsumables()], children: CONSUMABLES_ROUTES }];
}
