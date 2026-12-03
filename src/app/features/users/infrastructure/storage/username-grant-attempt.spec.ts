import { TestBed } from '@angular/core/testing';
import { UsernameGrantAttempt } from './username-grant-attempt';

const actor = 'operator';
const player = 'player';
const storageKey = 'oundtrack.username-grant.v1.operator.player';

describe(UsernameGrantAttempt.name, () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    sessionStorage.clear();
  });

  it('keeps the same key across injector re-creation and clears it only on completion', () => {
    const first = TestBed.inject(UsernameGrantAttempt).begin(actor, player);
    expect(first?.id).toBeTruthy();
    expect(sessionStorage.getItem(storageKey)).toBe(first?.id);
    TestBed.resetTestingModule();
    const restored = TestBed.inject(UsernameGrantAttempt);
    const retry = restored.begin(actor, player);
    expect(retry?.id).toBe(first?.id);
    expect(restored.begin('different-operator', player)?.id).not.toBe(retry?.id);

    retry?.complete();
    expect(sessionStorage.getItem(storageKey)).toBeNull();
    expect(restored.begin(actor, player)?.id).not.toBe(retry?.id);
  });

  it('does not replace a corrupt key with one that could send a duplicate grant', () => {
    sessionStorage.setItem(storageKey, 'corrupted');
    expect(TestBed.inject(UsernameGrantAttempt).begin(actor, player)).toBeNull();
    expect(sessionStorage.getItem(storageKey)).toBe('corrupted');
  });

  it('blocks the write if session storage cannot persist the retry key', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Unavailable', 'QuotaExceededError');
    });
    expect(TestBed.inject(UsernameGrantAttempt).begin(actor, player)).toBeNull();
  });
});
