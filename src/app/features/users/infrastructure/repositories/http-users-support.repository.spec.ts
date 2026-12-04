import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '@environments/environment';
import { firstValueFrom } from 'rxjs';
import { VerificationFilter } from '../../application/queries/users-directory.query';
import { HttpUsersSupportRepository } from './http-users-support.repository';
import { UsernameGrantAttempt } from '../storage/username-grant-attempt';

describe(HttpUsersSupportRepository.name, () => {
  let repository: HttpUsersSupportRepository;
  let mock: HttpTestingController;
  const base = `${environment.apiUrl}/admin`;
  const complete = vi.fn();

  beforeEach(() => {
    complete.mockClear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        HttpUsersSupportRepository,
        {
          provide: UsernameGrantAttempt,
          useValue: { begin: () => ({ id: 'operation', complete }) },
        },
      ],
    });
    repository = TestBed.inject(HttpUsersSupportRepository);
    mock = TestBed.inject(HttpTestingController);
  });
  afterEach(() => {
    mock.verify();
  });

  it('does not put email or other search terms in the request URL', async () => {
    const response = firstValueFrom(
      repository.list({
        search: 'alice@example.test',
        verification: VerificationFilter.Unverified,
      }),
    );
    const request = mock.expectOne(`${base}/users/search`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      search: 'alice@example.test',
      verification: 'unverified',
      after: undefined,
    });
    request.flush({ data: { items: [], nextCursor: null } });
    expect(await response).toEqual({ items: [], nextCursor: null });
  });

  it('sends opaque history cursors unmodified and reads both paged payloads', async () => {
    const before = '2026-03-01 10:11:12.123401~a0b1c2d3-0123-4abc-8123-0123456789ab';
    const page = { items: [], nextCursor: null };

    for (const [resource, response] of [
      ['solo-games', firstValueFrom(repository.soloGames({ id: 'player', before }))],
      ['matches', firstValueFrom(repository.recentMatches({ id: 'player', before }))],
      ['username-history', firstValueFrom(repository.usernameHistory({ id: 'player', before }))],
    ] as const) {
      const request = mock.expectOne((req) => req.url === `${base}/users/player/${resource}`);

      expect(request.request.method).toBe('GET');
      expect(request.request.params.get('before')).toBe(before);
      request.flush({ data: page });
      expect(await response).toEqual(page);
    }
  });

  it('sends an idempotency key and only completes the attempt after a successful response', async () => {
    const first = firstValueFrom(repository.grant({ id: 'player', actorId: 'operator' }));
    const error = expect(first).rejects.toMatchObject({ status: 503 });
    const path = `${base}/users/player/username-change-grants/operation`;
    const initial = mock.expectOne(path);
    expect(initial.request.method).toBe('PUT');
    expect(initial.request.body).toEqual({});
    initial.flush(null, { status: 503, statusText: 'Unavailable' });
    await error;
    expect(complete).not.toHaveBeenCalled();

    const second = firstValueFrom(repository.grant({ id: 'player', actorId: 'operator' }));
    mock.expectOne(path).flush({ data: { remainingCredits: 1 } });
    expect(await second).toEqual({ remainingCredits: 1 });
    expect(complete).toHaveBeenCalledOnce();
  });
});
