import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '@environments/environment';
import { RequestErrorCode } from '@shared/state/request/request-error';
import { ActivityPeriod } from '../../domain/models/activity-period.model';
import { ServiceHealth } from '../../domain/models/server-health.model';
import { HttpOverviewRepository } from './http-overview.repository';

const base = environment.apiUrl + '/admin';

function analyticsFixture() {
  return {
    days: ActivityPeriod.Week,
    capturedAt: '2026-12-04T22:00:00.000Z',
    buckets: [
      '2026-11-28',
      '2026-11-29',
      '2026-11-30',
      '2026-12-01',
      '2026-12-02',
      '2026-12-03',
      '2026-12-04',
    ].map((date) => ({
      date,
      registrations: 4,
      rankedMatches: 1,
      friendlyMatches: 2,
      soloMatches: 3,
    })),
  };
}

function healthFixture() {
  return {
    capturedAt: '2026-12-04T22:00:00.000Z',
    uptimeSeconds: 30,
    memory: { rssBytes: 1234, heapUsedBytes: 567 },
    services: { mysql: ServiceHealth.Healthy, redis: ServiceHealth.Unavailable },
  };
}

describe('Overview HTTP adapter', () => {
  let http: HttpTestingController;
  let repository: HttpOverviewRepository;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), HttpOverviewRepository],
    });
    http = TestBed.inject(HttpTestingController);
    repository = TestBed.inject(HttpOverviewRepository);
  });

  afterEach(() => {
    http.verify();
  });

  it('sends the selected range and exposes valid analytics and health snapshots', () => {
    const analytics = analyticsFixture();
    const health = healthFixture();
    const received = vi.fn();
    repository.analytics(ActivityPeriod.Week).subscribe(received);
    http.expectOne({ method: 'GET', url: base + '/analytics?days=7' }).flush({ data: analytics });
    expect(received).toHaveBeenLastCalledWith(analytics);

    repository.health().subscribe(received);
    http.expectOne({ method: 'GET', url: base + '/health' }).flush({
      data: { ...health, internal: 'not part of the view', memory: { ...health.memory, extra: 0 } },
    });
    expect(received).toHaveBeenLastCalledWith(health);
  });

  it('reports an inconsistent analytics range without displaying corrupted graphs', () => {
    const error = vi.fn();
    repository.analytics(ActivityPeriod.Week).subscribe({ error });
    const data = analyticsFixture();
    http
      .expectOne(base + '/analytics?days=7')
      .flush({ data: { ...data, buckets: [...data.buckets.slice(1), data.buckets.at(-1)] } });
    expect(error).toHaveBeenCalledExactlyOnceWith({ code: RequestErrorCode.Unknown });
  });

  it('does not present malformed service telemetry as an outage or healthy status', () => {
    const error = vi.fn();
    repository.health().subscribe({ error });
    http.expectOne(base + '/health').flush({ data: { ...healthFixture(), services: null } });
    expect(error).toHaveBeenCalledExactlyOnceWith({ code: RequestErrorCode.Unknown });
  });

  it('maps HTTP failures to the shared request error contract', () => {
    const error = vi.fn();
    repository.health().subscribe({ error });
    http.expectOne(base + '/health').flush(null, { status: 503, statusText: 'Unavailable' });
    expect(error).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ code: RequestErrorCode.Server, status: 503 }),
    );
  });
});
