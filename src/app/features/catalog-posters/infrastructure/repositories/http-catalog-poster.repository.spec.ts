import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '@environments/environment';
import { SupportedLocale } from '@shared/localization/supported-locale';
import { RequestErrorCode } from '@shared/state/request/request-error';
import { CatalogPosterOwnerType } from '../../domain/values/catalog-poster-owner-type';
import { HttpCatalogPosterRepository } from './http-catalog-poster.repository';

describe('Localized poster HTTP contract', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), HttpCatalogPosterRepository],
    });
  });
  afterEach(() => {
    TestBed.inject(HttpTestingController).verify();
  });

  it('loads the chosen movie locale independently of the Admin interface language', () => {
    const target = { id: 'm', type: CatalogPosterOwnerType.Movie, locale: SupportedLocale.English };
    const next = vi.fn();
    TestBed.inject(HttpCatalogPosterRepository).getOptions(target).subscribe(next);
    const get = TestBed.inject(HttpTestingController).expectOne(
      environment.apiUrl + '/movies/m/posters/en-EN',
    );
    const data = {
      currentUrl: null,
      currentSourcePath: null,
      currentStored: false,
      revision: 'r',
      options: [
        {
          path: '/test.jpg',
          previewUrl: 'https://image.tmdb.org/t/p/w342/test.jpg',
          width: 100,
          height: 150,
        },
      ],
    };
    expect(get.request.method).toBe('GET');
    expect(get.request.timeout).toBe(15_000);
    get.flush({ data });
    expect(next).toHaveBeenCalledWith(data);
  });

  it('saves only the poster identity and original revision for a TV locale', () => {
    const target = {
      id: 't',
      type: CatalogPosterOwnerType.TvSeries,
      locale: SupportedLocale.Italian,
    };
    const next = vi.fn();
    TestBed.inject(HttpCatalogPosterRepository)
      .selectPoster({ target, path: '/test.jpg', expectedRevision: 'x' })
      .subscribe(next);
    const put = TestBed.inject(HttpTestingController).expectOne(
      environment.apiUrl + '/tv-series/t/posters/it-IT',
    );
    expect(put.request.method).toBe('PUT');
    expect(put.request.timeout).toBe(15_000);
    expect(put.request.body).toEqual({ path: '/test.jpg', expectedRevision: 'x' });
    put.flush(null, { status: 204, statusText: 'No Content' });
    expect(next).toHaveBeenCalledOnce();
  });

  it.each([
    { currentStored: 'false' },
    {
      options: [
        {
          path: '/test.jpg',
          previewUrl: 'https://image.tmdb.org/test.jpg',
          width: '100',
          height: 150,
        },
      ],
    },
  ])('does not silently accept malformed poster options: %j', (overrides) => {
    const target = { id: 'm', type: CatalogPosterOwnerType.Movie, locale: SupportedLocale.English };
    const seen = vi.fn();
    const error = vi.fn();
    TestBed.inject(HttpCatalogPosterRepository).getOptions(target).subscribe({ next: seen, error });
    TestBed.inject(HttpTestingController)
      .expectOne(environment.apiUrl + '/movies/m/posters/en-EN')
      .flush({
        data: {
          currentUrl: null,
          currentSourcePath: null,
          currentStored: false,
          revision: 'r',
          options: [],
          ...overrides,
        },
      });
    expect(seen).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledExactlyOnceWith({ code: RequestErrorCode.Unknown });
  });

  it('preserves conflicts distinctly from general transport failures', () => {
    const target = {
      id: 't',
      type: CatalogPosterOwnerType.TvSeries,
      locale: SupportedLocale.Italian,
    };
    const error = vi.fn();
    TestBed.inject(HttpCatalogPosterRepository)
      .selectPoster({ target, path: '/test.jpg', expectedRevision: 'x' })
      .subscribe({ error });
    TestBed.inject(HttpTestingController)
      .expectOne(environment.apiUrl + '/tv-series/t/posters/it-IT')
      .flush({}, { status: 409, statusText: 'Conflict' });
    expect(error).toHaveBeenCalledWith(
      expect.objectContaining({ code: RequestErrorCode.Conflict }),
    );
  });
});
