import { RequestErrorCode } from '@shared/state/request/request-error';
import { RequestStatus } from '@shared/state/request/request-status';
import type { GameStatistics } from '../../domain/models/player-game.model';
import {
  PlayerOrderKind,
  type PlayerOrder,
  type PlayerTransaction,
} from '../../domain/models/player-economy.model';
import { UsersEconomyActions } from './actions/users-economy.actions';
import { UsersGameActions } from './actions/users-game.actions';
import { UsersInventoryActions } from './actions/users-inventory.actions';
import { UsersOrdersActions } from './actions/users-orders.actions';
import { UsersRecentMatchesActions } from './actions/users-recent-matches.actions';
import { UsersTransactionsActions } from './actions/users-transactions.actions';
import { usersReducer } from './users.reducer';
import { initialUsersState } from './users.state';

const failure = { error: { code: RequestErrorCode.Network } };
const stats: GameStatistics = {
  reliable: false,
  totals: {
    games: 0,
    completedGames: 0,
    interruptedGames: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    accuracy: null,
    totalScore: 0,
  },
};

describe('Player support request isolation', () => {
  it('keeps an independent request pending when the other one succeeds', () => {
    const id = 'player';
    const wallet = usersReducer(initialUsersState, UsersEconomyActions.requested({ id }));
    const both = usersReducer(wallet, UsersInventoryActions.requested({ id }));

    expect(both.inventoryRequest.status).toBe(RequestStatus.Pending);
    expect(both.economyRequest.status).toBe(RequestStatus.Pending);
    const received = usersReducer(both, UsersInventoryActions.succeeded({ result: [] }));
    expect(received.inventoryRequest.status).toBe(RequestStatus.Success);
    expect(received.economyRequest.status).toBe(RequestStatus.Pending);
  });

  it('keeps progression readable while the match history is unavailable', () => {
    const overview = {
      progression: { level: 1, totalXp: 0, maximumLevel: 20 },
      ranked: stats,
      friendly: stats,
    };
    const game = usersReducer(initialUsersState, UsersGameActions.succeeded({ result: overview }));
    const query = { id: 'player' };
    const pending = usersReducer(game, UsersRecentMatchesActions.requested(query));
    const failed = usersReducer(pending, UsersRecentMatchesActions.failed({ ...failure, query }));

    expect(failed.game).toBe(overview);
    expect(failed.gameRequest.status).toBe(RequestStatus.Success);
    expect(failed.recentMatches).toBeNull();
    expect(failed.recentMatchesRequest.status).toBe(RequestStatus.Error);
  });

  it('keeps inventory readable while wallet reconciliation fails', () => {
    const inventory = [{ itemId: 'item', name: 'Plot Armor', owned: 2, reserved: 1, available: 1 }];
    const state = usersReducer(
      initialUsersState,
      UsersInventoryActions.succeeded({ result: inventory }),
    );
    const failed = usersReducer(state, UsersEconomyActions.failed(failure));

    expect(failed.inventory).toBe(inventory);
    expect(failed.inventoryRequest.status).toBe(RequestStatus.Success);
    expect(failed.economyRequest.status).toBe(RequestStatus.Error);
  });

  it('preserves both cursors and loaded rows when a load-more request fails', () => {
    const tx: PlayerTransaction = {
      id: '2',
      reason: 'ranked',
      reference: 'match',
      delta: 2,
      balanceAfter: 6,
      createdAt: 2,
    };
    const order: PlayerOrder = {
      id: '2',
      orderId: 'order2',
      originalOrderId: null,
      itemName: 'Plot Armor',
      kind: PlayerOrderKind.Purchase,
      channel: 'COINS',
      total: 3,
      quantity: 1,
      createdAt: 2,
    };
    let state = usersReducer(
      initialUsersState,
      UsersTransactionsActions.succeeded({
        result: { items: [tx], nextCursor: '2' },
        append: false,
      }),
    );
    state = usersReducer(
      state,
      UsersOrdersActions.succeeded({ result: { items: [order], nextCursor: '2' }, append: false }),
    );
    state = usersReducer(state, UsersOrdersActions.failed(failure));
    state = usersReducer(state, UsersTransactionsActions.failed(failure));

    expect(state.orders).toEqual({ items: [order], nextCursor: '2' });
    expect(state.transactions).toEqual({ items: [tx], nextCursor: '2' });

    const next = { ...tx, id: '1' };
    state = usersReducer(
      state,
      UsersTransactionsActions.succeeded({
        result: { items: [next], nextCursor: null },
        append: true,
      }),
    );
    expect(state.transactions).toEqual({ items: [tx, next], nextCursor: null });
    expect(state.ordersRequest.status).toBe(RequestStatus.Error);
  });
});
