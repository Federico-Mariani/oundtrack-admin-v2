import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { usersSupportFeature } from '../users.feature';
@Injectable({ providedIn: 'root' })
export class UsersStoreDataFacade {
  private readonly store = inject(Store);
  readonly list = this.store.selectSignal(usersSupportFeature.selectList);
  readonly profile = this.store.selectSignal(usersSupportFeature.selectProfile);
  readonly game = this.store.selectSignal(usersSupportFeature.selectGame);
  readonly recentMatches = this.store.selectSignal(usersSupportFeature.selectRecentMatches);
  readonly usernameHistory = this.store.selectSignal(usersSupportFeature.selectUsernameHistory);
  readonly soloGames = this.store.selectSignal(usersSupportFeature.selectSoloGames);
  readonly inventory = this.store.selectSignal(usersSupportFeature.selectInventory);
  readonly economy = this.store.selectSignal(usersSupportFeature.selectEconomy);
  readonly transactions = this.store.selectSignal(usersSupportFeature.selectTransactions);
  readonly orders = this.store.selectSignal(usersSupportFeature.selectOrders);
  readonly moderation = this.store.selectSignal(usersSupportFeature.selectModeration);
  readonly receipt = this.store.selectSignal(usersSupportFeature.selectReceipt);
  readonly grant = this.store.selectSignal(usersSupportFeature.selectGrant);
}
