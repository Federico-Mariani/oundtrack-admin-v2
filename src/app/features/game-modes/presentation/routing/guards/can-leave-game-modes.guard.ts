import { inject } from '@angular/core';
import type { CanDeactivateFn } from '@angular/router';
import { AuthFacade } from '@features/auth';
import type { GameModesPage } from '../../pages/game-modes-page/game-modes-page';

export const canLeaveGameModes: CanDeactivateFn<GameModesPage> = (page) =>
  !inject(AuthFacade).data.isAuthenticated() || page.canLeave();
