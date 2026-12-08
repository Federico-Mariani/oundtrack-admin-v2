import type { Routes } from '@angular/router';
export { MAINTENANCE_PATHS } from './presentation/routing/maintenance.paths';
export { MAINTENANCE_NAVIGATION } from './presentation/routing/maintenance.navigation';

export async function loadMaintenanceRoutes(): Promise<Routes> {
  const [{ provideMaintenance }, { MAINTENANCE_ROUTES }] = await Promise.all([
    import('./maintenance.providers'),
    import('./presentation/routing/maintenance.routes'),
  ]);
  return [{ path: '', providers: [provideMaintenance()], children: MAINTENANCE_ROUTES }];
}
