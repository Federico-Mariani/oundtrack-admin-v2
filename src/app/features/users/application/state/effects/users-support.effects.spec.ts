import { Actions } from '@ngrx/effects';
import type { Action } from '@ngrx/store';
import { Subject, of, throwError, type Observable } from 'rxjs';
import { RequestErrorCode } from '@shared/state/request/request-error';
import type { PlayerAccount, SupportPage } from '../../../domain/models/player-account.model';
import type { UsersSupportRepositoryPort } from '../../ports/users-support-repository.port';
import { VerificationFilter } from '../../queries/users-directory.query';
import { UsersEconomyActions } from '../actions/users-economy.actions';
import { UsersGameActions } from '../actions/users-game.actions';
import { UsersGrantActions } from '../actions/users-grant.actions';
import { UsersInventoryActions } from '../actions/users-inventory.actions';
import { UsersListActions } from '../actions/users-list.actions';
import { UsersOrdersActions } from '../actions/users-orders.actions';
import { UsersProfileActions } from '../actions/users-profile.actions';
import { UsersRecentMatchesActions } from '../actions/users-recent-matches.actions';
import { UsersUsernameHistoryActions } from '../actions/users-username-history.actions';
import { UsersSoloGamesActions } from '../actions/users-solo-games.actions';
import { UsersTransactionsActions } from '../actions/users-transactions.actions';
import { economyEffect } from './users-economy.effects';
import { gameEffect } from './users-game.effects';
import { grantEffect } from './users-grant.effects';
import { inventoryEffect } from './users-inventory.effects';
import { listEffect } from './users-list.effects';
import { ordersEffect } from './users-orders.effects';
import { profileEffect } from './users-profile.effects';
import { recentMatchesEffect } from './users-recent-matches.effects';
import { usernameHistoryEffect } from './users-username-history.effects';
import { soloGamesEffect } from './users-solo-games.effects';
import { transactionsEffect } from './users-transactions.effects';

const requestError = { code: RequestErrorCode.Network };
const user = { id: 'player' };
const grant = { ...user, actorId: 'operator' };
const directory = { search: '', verification: VerificationFilter.All };
const emptyPage = { items: [], nextCursor: null };

function repository(
  overrides: Partial<UsersSupportRepositoryPort> = {},
): UsersSupportRepositoryPort {
  const fail = (): Observable<never> => throwError(() => requestError);
  return {
    list: fail,
    profile: fail,
    game: fail,
    recentMatches: fail,
    usernameHistory: fail,
    soloGames: fail,
    economy: fail,
    inventory: fail,
    transactions: fail,
    orders: fail,
    refund: fail,
    grant: fail,
    moderation: fail,
    setModeration: fail,
    ...overrides,
  };
}

describe('Player support effects', () => {
  const failures: ReadonlyArray<{
    run: (actions: Actions, backend: UsersSupportRepositoryPort) => Observable<Action>;
    request: Action;
    failed: Action;
  }> = [
    {
      run: listEffect,
      request: UsersListActions.requested(directory),
      failed: UsersListActions.failed({ error: requestError }),
    },
    {
      run: profileEffect,
      request: UsersProfileActions.requested(user),
      failed: UsersProfileActions.failed({ error: requestError }),
    },
    {
      run: gameEffect,
      request: UsersGameActions.requested(user),
      failed: UsersGameActions.failed({ error: requestError }),
    },
    {
      run: recentMatchesEffect,
      request: UsersRecentMatchesActions.requested(user),
      failed: UsersRecentMatchesActions.failed({ query: user, error: requestError }),
    },
    {
      run: usernameHistoryEffect,
      request: UsersUsernameHistoryActions.requested(user),
      failed: UsersUsernameHistoryActions.failed({ query: user, error: requestError }),
    },
    {
      run: soloGamesEffect,
      request: UsersSoloGamesActions.requested(user),
      failed: UsersSoloGamesActions.failed({ query: user, error: requestError }),
    },
    {
      run: economyEffect,
      request: UsersEconomyActions.requested(user),
      failed: UsersEconomyActions.failed({ error: requestError }),
    },
    {
      run: inventoryEffect,
      request: UsersInventoryActions.requested(user),
      failed: UsersInventoryActions.failed({ error: requestError }),
    },
    {
      run: transactionsEffect,
      request: UsersTransactionsActions.requested(user),
      failed: UsersTransactionsActions.failed({ error: requestError }),
    },
    {
      run: ordersEffect,
      request: UsersOrdersActions.requested(user),
      failed: UsersOrdersActions.failed({ error: requestError }),
    },
    {
      run: grantEffect,
      request: UsersGrantActions.requested(grant),
      failed: UsersGrantActions.failed({ error: requestError }),
    },
  ];

  it.each(failures)('preserves the mapped error for $request.type', ({ run, request, failed }) => {
    const seen: Array<Action> = [];
    run(new Actions(of(request)), repository()).subscribe((action) => seen.push(action));
    expect(seen).toEqual([failed]);
  });

  it('discards older directory responses and does not restore rows after reset', () => {
    const stream = new Subject<Action>();
    const old = new Subject<SupportPage<PlayerAccount>>();
    const fresh = new Subject<SupportPage<PlayerAccount>>();
    const list = vi
      .fn<UsersSupportRepositoryPort['list']>()
      .mockReturnValueOnce(old)
      .mockReturnValueOnce(fresh);
    const seen: Array<Action> = [];
    const subscription = listEffect(new Actions(stream), repository({ list })).subscribe((action) =>
      seen.push(action),
    );
    stream.next(UsersListActions.requested(directory));
    stream.next(UsersListActions.requested({ ...directory, search: 'new filter' }));
    old.next(emptyPage);
    expect(seen).toEqual([]);
    stream.next(UsersListActions.reset());
    fresh.next(emptyPage);
    expect(seen).toEqual([]);
    subscription.unsubscribe();
  });

  it('ignores a second grant while pending, runs inventory independently and drops a canceled result', () => {
    const actions = new Subject<Action>();
    const pending = new Subject<{ readonly remainingCredits: number }>();
    const newGrant = vi
      .fn<UsersSupportRepositoryPort['grant']>()
      .mockReturnValueOnce(pending)
      .mockReturnValueOnce(of({ remainingCredits: 1 }));
    const repo = repository({ grant: newGrant, inventory: () => of([]) });
    const seen: Array<Action> = [];
    const source = new Actions(actions);
    const grants = grantEffect(source, repo).subscribe((action) => seen.push(action));
    const inventory = inventoryEffect(source, repo).subscribe((action) => seen.push(action));

    actions.next(UsersGrantActions.requested(grant));
    actions.next(UsersGrantActions.requested(grant));
    actions.next(UsersInventoryActions.requested(user));
    expect(newGrant).toHaveBeenCalledTimes(1);
    expect(seen).toEqual([UsersInventoryActions.succeeded({ result: [] })]);
    actions.next(UsersGrantActions.reset());
    pending.next({ remainingCredits: 1 });
    expect(seen).toHaveLength(1);
    actions.next(UsersGrantActions.requested({ ...grant, id: 'other' }));
    expect(seen.at(-1)).toEqual(UsersGrantActions.succeeded({ result: { remainingCredits: 1 } }));
    grants.unsubscribe();
    inventory.unsubscribe();
  });
});
