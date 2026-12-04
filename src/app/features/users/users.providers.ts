import * as refunds from './application/state/effects/users-refund.effects';
import { makeEnvironmentProviders, type EnvironmentProviders } from '@angular/core';
import { provideState } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { USERS_SUPPORT_REPOSITORY } from './application/tokens/users-support-repository.token';
import { HttpUsersSupportRepository } from './infrastructure/repositories/http-users-support.repository';
import { usersSupportFeature } from './application/state/users.feature';
import * as list from './application/state/effects/users-list.effects';
import * as profile from './application/state/effects/users-profile.effects';
import * as game from './application/state/effects/users-game.effects';
import * as recentMatches from './application/state/effects/users-recent-matches.effects';
import * as usernameHistory from './application/state/effects/users-username-history.effects';
import * as soloGames from './application/state/effects/users-solo-games.effects';
import * as inventory from './application/state/effects/users-inventory.effects';
import * as economy from './application/state/effects/users-economy.effects';
import * as transactions from './application/state/effects/users-transactions.effects';
import * as orders from './application/state/effects/users-orders.effects';
import * as moderation from './application/state/effects/users-moderation.effects';
import * as setModeration from './application/state/effects/users-set-moderation.effects';
import * as grant from './application/state/effects/users-grant.effects';
export function provideUsersSupport(): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: USERS_SUPPORT_REPOSITORY, useClass: HttpUsersSupportRepository },
    provideState(usersSupportFeature),
    provideEffects(
      list,
      profile,
      game,
      recentMatches,
      usernameHistory,
      soloGames,
      economy,
      inventory,
      transactions,
      orders,
      moderation,
      setModeration,
      refunds,
      grant,
    ),
  ]);
}
