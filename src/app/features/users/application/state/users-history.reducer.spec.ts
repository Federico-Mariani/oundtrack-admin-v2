import { RequestErrorCode } from '@shared/state/request/request-error';
import { RequestStatus } from '@shared/state/request/request-status';
import type { PlayerMatch } from '../../domain/models/player-game.model';
import { UsernameEventAction } from '../../domain/models/player-username-event.model';
import { UsersRecentMatchesActions as matches } from './actions/users-recent-matches.actions';
import { UsersUsernameHistoryActions as usernames } from './actions/users-username-history.actions';
import { usersReducer } from './users.reducer';
import { initialUsersState } from './users.state';

describe('Player history pagination', () => {
  const account = { id: 'selected-player' };
  const error = { code: RequestErrorCode.Network };

  function match(id: string): PlayerMatch {
    return { id, kind: 'friendly', status: 'completed', gameId: null, createdAt: 1, updatedAt: 1 };
  }

  it('retains existing matches after an older page fails and appends the requested cursor on retry', () => {
    const first = { items: [match('recent')], nextCursor: 'cursor' };
    const olderQuery = { ...account, before: first.nextCursor };
    let state = usersReducer(initialUsersState, matches.requested(account));

    state = usersReducer(state, matches.succeeded({ query: account, result: first }));
    state = usersReducer(state, usernames.requested(account));
    state = usersReducer(state, matches.requested(olderQuery));
    state = usersReducer(state, matches.failed({ query: olderQuery, error }));

    expect(state.recentMatches).toEqual(first);
    expect(state.recentMatchesRequest.status).toBe(RequestStatus.Error);
    expect(state.usernameHistoryRequest.status).toBe(RequestStatus.Pending);

    state = usersReducer(state, matches.requested(olderQuery));
    const stale = matches.succeeded({ query: account, result: { items: [], nextCursor: null } });
    expect(usersReducer(state, stale)).toBe(state);

    const older = { items: [match('older')], nextCursor: null };
    state = usersReducer(state, matches.succeeded({ query: olderQuery, result: older }));
    expect(state.recentMatches).toEqual({
      items: [...first.items, ...older.items],
      nextCursor: null,
    });
  });

  it('does not reinsert another account’s late success or failure after navigation', () => {
    const event = {
      id: 'event',
      action: UsernameEventAction.Claim,
      actorId: account.id,
      previousFullUsername: null,
      nextFullUsername: 'Test#123456',
      createdAt: 1,
    };
    let state = usersReducer(initialUsersState, usernames.requested(account));
    const received = usernames.succeeded({
      query: account,
      result: { items: [event], nextCursor: 'next' },
    });

    state = usersReducer(state, received);
    expect(state.usernameHistory?.items).toEqual([event]);

    const older = { ...account, before: 'next' };
    state = usersReducer(state, usernames.requested(older));
    state = usersReducer(state, usernames.reset());
    state = usersReducer(state, usernames.requested({ id: 'another-player' }));

    expect(usersReducer(state, received)).toBe(state);
    expect(usersReducer(state, usernames.failed({ query: older, error }))).toBe(state);
    expect(state.usernameHistory).toBeNull();
    expect(state.usernameHistoryRequest.status).toBe(RequestStatus.Pending);
  });
});
