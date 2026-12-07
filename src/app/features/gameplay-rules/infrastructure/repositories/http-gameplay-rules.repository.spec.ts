import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '@environments/environment';
import { RequestErrorCode } from '@shared/state/request/request-error';
import { gameplayRulesFixture } from '../../testing/gameplay-rules.fixture';
import { HttpGameplayRulesRepository } from './http-gameplay-rules.repository';

describe('Gameplay rules HTTP adapter', () => {
  let http: HttpTestingController;
  let repository: HttpGameplayRulesRepository;
  const url = environment.apiUrl + '/admin/gameplay-rules';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), HttpGameplayRulesRepository],
    });
    http = TestBed.inject(HttpTestingController);
    repository = TestBed.inject(HttpGameplayRulesRepository);
  });
  afterEach(() => {
    http.verify();
  });

  it('reads the envelope and publishes one expected revision with the full draft', () => {
    const snapshot = gameplayRulesFixture();
    const seen = vi.fn();
    repository.read().subscribe(seen);
    http.expectOne({ method: 'GET', url }).flush({ data: snapshot });
    expect(seen).toHaveBeenLastCalledWith(snapshot);
    const command = {
      expectedRevision: snapshot.revision,
      experience: snapshot.experience,
      roundScoring: snapshot.roundScoring,
    };
    repository.publish(command).subscribe(seen);
    const request = http.expectOne({ method: 'PUT', url });
    expect(request.request.body).toEqual(command);
    request.flush({ data: { ...snapshot, revision: 4 } });
    expect(seen).toHaveBeenLastCalledWith({ ...snapshot, revision: 4 });
  });

  it('distinguishes a stale write from a corrupt response', () => {
    const snapshot = gameplayRulesFixture();
    const error = vi.fn();
    repository
      .publish({
        expectedRevision: 0,
        roundScoring: snapshot.roundScoring,
        experience: snapshot.experience,
      })
      .subscribe({ error });
    http.expectOne({ method: 'PUT', url }).flush(null, { status: 409, statusText: 'Conflict' });
    expect(error).toHaveBeenLastCalledWith(
      expect.objectContaining({ code: RequestErrorCode.Conflict }),
    );

    repository.read().subscribe({ error });
    http
      .expectOne({ method: 'GET', url })
      .flush({ data: { ...snapshot, experience: { ...snapshot.experience, accuracy: -1 } } });
    expect(error).toHaveBeenLastCalledWith({ code: RequestErrorCode.Unknown });
  });
});
