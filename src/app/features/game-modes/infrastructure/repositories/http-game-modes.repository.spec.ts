import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '@environments/environment';
import { RequestErrorCode } from '@shared/state/request/request-error';
import { GameModeInfoUpload } from '../services/game-mode-info-upload.service';
import { HttpGameModesRepository } from './http-game-modes.repository';

const settings = {
  totalRounds: 10,
  totalHintsForRound: 2,
  totalSecondsForRespond: 45,
  maxPoints: 1000,
  percentageOfSimilarity: 80,
};
const info = [{ language: 'en-EN', name: 'Ranked', description: null, image: null }];
const initial = { id: 'ranked', title: 'Ranked', revision: 1, info, ...settings };
const url = environment.apiUrl + '/admin/game-modes';

describe('Game mode HTTP contract', () => {
  let http: HttpTestingController;
  let repository: HttpGameModesRepository;
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        GameModeInfoUpload,
        HttpGameModesRepository,
      ],
    });
    http = TestBed.inject(HttpTestingController);
    repository = TestBed.inject(HttpGameModesRepository);
  });
  afterEach(() => {
    http.verify();
  });

  it('unwraps the configured game modes', () => {
    const next = vi.fn();
    repository.read().subscribe(next);
    http.expectOne({ method: 'GET', url }).flush({ data: [initial] });
    expect(next).toHaveBeenCalledWith([initial]);
  });

  it('loads the full list even if a stored mode predates the current editor limits', () => {
    const next = vi.fn();
    const legacy = { ...initial, id: 'legacy', totalHintsForRound: 6, percentageOfSimilarity: 0 };
    repository.read().subscribe(next);
    http.expectOne({ method: 'GET', url }).flush({ data: [legacy, initial] });
    expect(next).toHaveBeenCalledWith([legacy, initial]);
  });

  it('creates a localized mode with no similarity override', () => {
    const received = vi.fn();
    const command = {
      ...settings,
      info: [{ language: 'en-EN', name: 'Quick play', description: 'Short rounds' }],
      percentageOfSimilarity: null,
    } as const;
    repository.create(command).subscribe(received);
    const req = http.expectOne({ method: 'POST', url });
    expect(req.request.body).toEqual(command);
    const created = {
      ...initial,
      id: 'new-mode',
      title: command.info[0].name,
      info: [{ ...command.info[0], image: null }],
      percentageOfSimilarity: null,
      revision: 3,
    };
    req.flush({ data: created });
    expect(received).toHaveBeenCalledWith(created);
  });

  it('keeps strict range checks for the response to a save', () => {
    const error = vi.fn();
    repository.save({ id: initial.id, expectedRevision: 1, settings }).subscribe({ error });
    http.expectOne(url + '/ranked').flush({
      data: { ...initial, revision: 2, totalHintsForRound: 6 },
    });
    expect(error).toHaveBeenCalledOnce();
  });

  it('passes only the revision and the settings into the PUT request', () => {
    const next = vi.fn();
    const id = 'ranked-2026';
    repository.save({ id, expectedRevision: 1, settings }).subscribe(next);
    const request = http.expectOne({ method: 'PUT', url: url + '/' + id });
    expect(request.request.body).toEqual({ expectedRevision: 1, ...settings });
    const data = { ...initial, id, revision: 2 };
    request.flush({ data });
    expect(next).toHaveBeenCalledWith(data);
  });

  it('surfaces optimistic conflicts without automatically retrying the mutation', () => {
    const error = vi.fn();
    repository.save({ id: initial.id, expectedRevision: 1, settings }).subscribe({ error });
    http
      .expectOne({ method: 'PUT', url: url + '/ranked' })
      .flush({ message: 'Conflict' }, { status: 409, statusText: 'Conflict' });
    expect(error).toHaveBeenCalledWith(
      expect.objectContaining({ code: RequestErrorCode.Conflict }),
    );
  });

  it('rejects duplicate IDs, malformed settings and responses for another mode', () => {
    const error = vi.fn();
    repository.read().subscribe({ error });
    http.expectOne(url).flush({ data: [initial, initial] });
    repository.read().subscribe({ error });
    http.expectOne(url).flush({ data: [{ ...initial, totalHintsForRound: '6' }] });
    repository.save({ id: initial.id, expectedRevision: 1, settings }).subscribe({ error });
    http.expectOne(url + '/ranked').flush({ data: { ...initial, id: 'local' } });
    expect(error).toHaveBeenCalledTimes(3);
  });
});
