import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { createRequestSignals } from '@shared/state/request-signals';
import { usersSupportFeature } from '../users.feature';
@Injectable({ providedIn: 'root' })
export class UsersStoreRequestsFacade {
  private readonly store = inject(Store);
  readonly list = createRequestSignals(
    this.store.selectSignal(usersSupportFeature.selectListRequest),
  );
  readonly profile = createRequestSignals(
    this.store.selectSignal(usersSupportFeature.selectProfileRequest),
  );
  readonly game = createRequestSignals(
    this.store.selectSignal(usersSupportFeature.selectGameRequest),
  );
  readonly recentMatches = createRequestSignals(
    this.store.selectSignal(usersSupportFeature.selectRecentMatchesRequest),
  );
  readonly usernameHistory = createRequestSignals(
    this.store.selectSignal(usersSupportFeature.selectUsernameHistoryRequest),
  );
  readonly soloGames = createRequestSignals(
    this.store.selectSignal(usersSupportFeature.selectSoloGamesRequest),
  );
  readonly inventory = createRequestSignals(
    this.store.selectSignal(usersSupportFeature.selectInventoryRequest),
  );
  readonly economy = createRequestSignals(
    this.store.selectSignal(usersSupportFeature.selectEconomyRequest),
  );
  readonly transactions = createRequestSignals(
    this.store.selectSignal(usersSupportFeature.selectTransactionsRequest),
  );
  readonly orders = createRequestSignals(
    this.store.selectSignal(usersSupportFeature.selectOrdersRequest),
  );
  readonly moderation = createRequestSignals(
    this.store.selectSignal(usersSupportFeature.selectModerationRequest),
  );
  readonly setModeration = createRequestSignals(
    this.store.selectSignal(usersSupportFeature.selectSetModerationRequest),
  );
  readonly refund = createRequestSignals(
    this.store.selectSignal(usersSupportFeature.selectRefundRequest),
  );
  readonly grant = createRequestSignals(
    this.store.selectSignal(usersSupportFeature.selectGrantRequest),
  );
}
