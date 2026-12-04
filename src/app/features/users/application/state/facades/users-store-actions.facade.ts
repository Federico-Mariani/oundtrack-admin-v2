import type { RefundPurchaseCommand } from '../../commands/refund-purchase.command';
import { UsersRefundActions } from '../actions/users-refund.actions';
import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import type {
  UsersDirectoryQuery,
  PlayerQuery,
  PlayerHistoryQuery,
} from '../../../application/queries/users-directory.query';
import type { GrantUsernameCommand } from '../../../application/commands/grant-username.command';
import { UsersListActions } from '../actions/users-list.actions';
import { UsersProfileActions } from '../actions/users-profile.actions';
import { UsersGameActions } from '../actions/users-game.actions';
import { UsersRecentMatchesActions } from '../actions/users-recent-matches.actions';
import { UsersUsernameHistoryActions } from '../actions/users-username-history.actions';
import { UsersSoloGamesActions } from '../actions/users-solo-games.actions';
import { UsersInventoryActions } from '../actions/users-inventory.actions';
import { UsersEconomyActions } from '../actions/users-economy.actions';
import { UsersTransactionsActions } from '../actions/users-transactions.actions';
import { UsersOrdersActions } from '../actions/users-orders.actions';
import type { SetPlayerModerationCommand } from '../../commands/set-player-moderation.command';
import { UsersModerationActions } from '../actions/users-moderation.actions';
import { UsersSetModerationActions } from '../actions/users-set-moderation.actions';
import { UsersGrantActions } from '../actions/users-grant.actions';
@Injectable({ providedIn: 'root' })
export class UsersStoreActionsFacade {
  private readonly store = inject(Store);
  list(value: UsersDirectoryQuery): void {
    this.store.dispatch(UsersListActions.requested(value));
  }
  resetList(): void {
    this.store.dispatch(UsersListActions.reset());
  }
  profile(value: PlayerQuery): void {
    this.store.dispatch(UsersProfileActions.requested(value));
  }
  resetProfile(): void {
    this.store.dispatch(UsersProfileActions.reset());
  }
  game(value: PlayerQuery): void {
    this.store.dispatch(UsersGameActions.requested(value));
  }
  resetGame(): void {
    this.store.dispatch(UsersGameActions.reset());
  }
  recentMatches(value: PlayerHistoryQuery): void {
    this.store.dispatch(UsersRecentMatchesActions.requested(value));
  }
  resetRecentMatches(): void {
    this.store.dispatch(UsersRecentMatchesActions.reset());
  }
  usernameHistory(value: PlayerHistoryQuery): void {
    this.store.dispatch(UsersUsernameHistoryActions.requested(value));
  }
  resetUsernameHistory(): void {
    this.store.dispatch(UsersUsernameHistoryActions.reset());
  }
  soloGames(value: PlayerHistoryQuery): void {
    this.store.dispatch(UsersSoloGamesActions.requested(value));
  }
  resetSoloGames(): void {
    this.store.dispatch(UsersSoloGamesActions.reset());
  }
  inventory(value: PlayerQuery): void {
    this.store.dispatch(UsersInventoryActions.requested(value));
  }
  resetInventory(): void {
    this.store.dispatch(UsersInventoryActions.reset());
  }
  economy(value: PlayerQuery): void {
    this.store.dispatch(UsersEconomyActions.requested(value));
  }
  resetEconomy(): void {
    this.store.dispatch(UsersEconomyActions.reset());
  }
  transactions(value: PlayerHistoryQuery): void {
    this.store.dispatch(UsersTransactionsActions.requested(value));
  }
  resetTransactions(): void {
    this.store.dispatch(UsersTransactionsActions.reset());
  }
  orders(value: PlayerHistoryQuery): void {
    this.store.dispatch(UsersOrdersActions.requested(value));
  }
  resetOrders(): void {
    this.store.dispatch(UsersOrdersActions.reset());
  }
  moderation(query: PlayerHistoryQuery): void {
    this.store.dispatch(UsersModerationActions.requested(query));
  }
  resetModeration(): void {
    this.store.dispatch(UsersModerationActions.reset());
  }
  setModeration(command: SetPlayerModerationCommand): void {
    this.store.dispatch(UsersSetModerationActions.requested(command));
  }
  resetSetModeration(): void {
    this.store.dispatch(UsersSetModerationActions.reset());
  }
  refundPurchase(command: RefundPurchaseCommand): void {
    this.store.dispatch(UsersRefundActions.requested({ command }));
  }
  resetRefund(): void {
    this.store.dispatch(UsersRefundActions.reset());
  }
  grant(value: GrantUsernameCommand): void {
    this.store.dispatch(UsersGrantActions.requested(value));
  }
  resetGrant(): void {
    this.store.dispatch(UsersGrantActions.reset());
  }
}
