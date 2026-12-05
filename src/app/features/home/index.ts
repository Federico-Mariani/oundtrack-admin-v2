import type { Routes } from '@angular/router';

export async function loadHomeRoutes(): Promise<Routes> {
  const [{ provideHomeOverview }, { HOME_ROUTES }] = await Promise.all([
    import('./home.providers'),
    import('./presentation/routing/home.routes'),
  ]);
  return [{ path: '', providers: [provideHomeOverview()], children: HOME_ROUTES }];
}
