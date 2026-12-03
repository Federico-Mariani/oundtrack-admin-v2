import type { Routes } from '@angular/router';

export { USERS_PATHS } from './presentation/routing/users.paths';
export { USERS_NAVIGATION } from './presentation/routing/users.navigation';

export async function loadUsersRoutes(): Promise<Routes> {
  const [{ provideUsersSupport }, { USERS_ROUTES }] = await Promise.all([
    import('./users.providers'),
    import('./presentation/routing/users.routes'),
  ]);
  return [{ path: '', providers: [provideUsersSupport()], children: USERS_ROUTES }];
}

export {
  sanitizeUsersSupportAction,
  sanitizeUsersSupportState,
} from './application/state/users-state-definition';
