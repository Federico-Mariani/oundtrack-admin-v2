import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { UsersFacade } from '../../../application/state/facades/users.facade';
import type { PlayerProfile } from '../../../domain/models/player-profile.model';
import { UserDetailPage } from './user-detail-page';

describe(UserDetailPage.name, () => {
  it('accepts a pasted uppercase UUID while keeping another player hidden during navigation', () => {
    const first = 'a0b1c2d3-0123-4abc-8123-0123456789ab';
    const second = 'b0b1c2d3-0123-4abc-8123-0123456789ab';
    const params = new BehaviorSubject(convertToParamMap({ userId: first.toUpperCase() }));
    const loadProfile = vi.fn();
    const reset = vi.fn();
    const player = (id: string, fullUsername: string): PlayerProfile => ({
      account: {
        id,
        fullUsername,
        email: 'player@example.test',
        emailVerified: true,
        usernameChangeCredits: 0,
        createdAt: 0,
      },
      lives: null,
      usernameHistory: [],
    });
    const profile = signal<PlayerProfile | null>(null);
    TestBed.configureTestingModule({
      providers: [
        { provide: ActivatedRoute, useValue: { paramMap: params } },
        {
          provide: UsersFacade,
          useValue: {
            data: { profile },
            actions: {
              profile: loadProfile,
              resetProfile: reset,
              resetGame: reset,
              resetRecentMatches: reset,
              resetEconomy: reset,
              resetInventory: reset,
              resetTransactions: reset,
              resetOrders: reset,
              resetGrant: reset,
            },
          },
        },
      ],
    });
    TestBed.overrideComponent(UserDetailPage, {
      set: { imports: [], template: '{{ profile()?.account?.fullUsername }}' },
    });

    const fixture = TestBed.createComponent(UserDetailPage);
    const host = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    expect(loadProfile).toHaveBeenLastCalledWith({ id: first });

    profile.set(player(first, 'First#123456'));
    fixture.detectChanges();
    expect(host.textContent).toBe('First#123456');

    params.next(convertToParamMap({ userId: first }));
    fixture.detectChanges();
    expect(loadProfile).toHaveBeenCalledTimes(1);

    params.next(convertToParamMap({ userId: second.toUpperCase() }));
    fixture.detectChanges();
    expect(loadProfile).toHaveBeenLastCalledWith({ id: second });
    expect(host.textContent).toBe('');

    profile.set(player(second, 'Second#123456'));
    fixture.detectChanges();
    expect(host.textContent).toBe('Second#123456');
  });
});
