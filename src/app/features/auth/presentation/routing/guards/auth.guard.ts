import { inject } from '@angular/core';
import type { CanActivateFn } from '@angular/router';
import { filter, map, take } from 'rxjs';
import { AuthFacade } from '../../../application/state/facades/auth.facade';
import { AuthNavigationService } from '../auth-navigation.service';

/** Allows navigation only after the server profile confirms the Admin role; otherwise redirects to login. */
export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthFacade);
  const navigation = inject(AuthNavigationService);

  return auth.data.adminAccess$.pipe(
    filter((decision): decision is boolean => decision !== null),
    take(1),
    map((allowed) => allowed || navigation.loginRedirect(state.url)),
  );
};
