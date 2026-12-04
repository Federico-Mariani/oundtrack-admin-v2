import { Actions } from '@ngrx/effects';
import type { Action } from '@ngrx/store';
import { of, Subject, throwError } from 'rxjs';
import { RequestErrorCode } from '@shared/state/request/request-error';
import type { UsersSupportRepositoryPort } from '../../ports/users-support-repository.port';
import type { PlayerModeration } from '../../../domain/models/player-moderation.model';
import { UsersModerationActions as read } from '../actions/users-moderation.actions';
import { UsersSetModerationActions as write } from '../actions/users-set-moderation.actions';
import { usersReducer } from '../users.reducer';
import { moderationEffect } from './users-moderation.effects';
import { setModerationEffect } from './users-set-moderation.effects';

const account = { id: 'player' };
const initial = {
  blocked: false,
  canModerate: true,
  revision: null,
  items: [],
  nextCursor: '12',
};
const command = {
  ...account,
  operationId: 'operation',
  blocked: true,
  expectedRevision: null,
  reason: 'Reviewed abuse',
};

describe('Player moderation state', () => {
  it('admits one write at a time and ignores the result after leaving a player', () => {
    const events = new Subject<Action>();
    const pending = new Subject<null>();
    const setModeration = vi.fn().mockReturnValue(pending);
    const repository = { setModeration } as unknown as UsersSupportRepositoryPort;
    const dispatch = vi.fn();
    const subscription = setModerationEffect(new Actions(events), repository).subscribe(dispatch);

    events.next(write.requested(command));
    events.next(write.requested({ ...command, reason: 'Second request' }));
    expect(setModeration).toHaveBeenCalledExactlyOnceWith(expect.objectContaining(command));

    events.next(write.reset());
    pending.next(null);
    expect(dispatch).not.toHaveBeenCalled();

    setModeration.mockReturnValueOnce(of(null));
    events.next(write.requested(command));
    expect(dispatch).toHaveBeenCalledWith(write.succeeded({ blocked: true }));
    subscription.unsubscribe();
  });

  it('surfaces a network error and uses the same operation on a deliberate retry', () => {
    const events = new Subject<Action>();
    const error = { code: RequestErrorCode.Network };
    const setModeration = vi
      .fn()
      .mockReturnValueOnce(throwError(() => error))
      .mockReturnValueOnce(of(null));
    const repository = { setModeration } as unknown as UsersSupportRepositoryPort;
    const dispatch = vi.fn();
    const subscription = setModerationEffect(new Actions(events), repository).subscribe(dispatch);

    events.next(write.requested(command));
    expect(dispatch).toHaveBeenCalledWith(write.failed({ error }));
    events.next(write.requested(command));
    expect(setModeration).toHaveBeenNthCalledWith(1, expect.objectContaining(command));
    expect(setModeration).toHaveBeenNthCalledWith(2, expect.objectContaining(command));
    expect(dispatch).toHaveBeenLastCalledWith(write.succeeded({ blocked: true }));
    subscription.unsubscribe();
  });

  it('cancels the previous profile request and keeps page cursors independent from writes', () => {
    const events = new Subject<Action>();
    const pending = new Subject<PlayerModeration>();
    const moderation = vi.fn().mockReturnValueOnce(pending).mockReturnValueOnce(of(initial));
    const repository = { moderation } as unknown as UsersSupportRepositoryPort;
    const dispatch = vi.fn();
    const subscription = moderationEffect(new Actions(events), repository).subscribe(dispatch);

    events.next(read.requested(account));
    events.next(read.reset());
    events.next(read.requested({ id: 'other' }));
    pending.next({ ...initial, blocked: true });
    expect(dispatch).toHaveBeenCalledExactlyOnceWith(
      read.succeeded({ result: initial, append: false }),
    );

    const state = usersReducer(undefined, read.succeeded({ result: initial, append: false }));
    const older = { ...initial, blocked: true, revision: 'newer', nextCursor: null };
    const appended = usersReducer(state, read.succeeded({ result: older, append: true }));
    expect(appended.moderation).toMatchObject({ blocked: false, revision: null, nextCursor: null });
    expect(appended.setModerationRequest).toBe(state.setModerationRequest);
    subscription.unsubscribe();
  });
});
