import { inject } from '@angular/core';
import type { CanDeactivateFn } from '@angular/router';
import { AuthFacade } from '@features/auth';
import type { GameplayRulesPage } from '../../pages/gameplay-rules-page/gameplay-rules-page';

export const canLeaveGameplayRules: CanDeactivateFn<GameplayRulesPage> = (page) =>
  !inject(AuthFacade).data.isAuthenticated() || page.canLeave();
