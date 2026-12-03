import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SupportedLocale } from '@shared/localization/supported-locale';
import { environment } from '@environments/environment';
import { CatalogChange } from '../../application/commands/catalog-change.command';
import { CatalogStatus } from '../../domain/models/catalog-status.model';
import { consumableFixture, definitionFixture } from '../../testing/catalog.fixtures';
import { HttpConsumablesRepository } from './http-consumables.repository';
const base = environment.apiUrl + '/admin/consumables';
describe('Administrative catalog HTTP contract', () => {
  let http: HttpTestingController, repo: HttpConsumablesRepository;
  const item = consumableFixture(),
    wire = {
      ...item,
      program: item.program,
      translations: [{ locale: 'en-EN', name: 'Filter', description: 'Filtered audio' }],
    };
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), HttpConsumablesRepository],
    });
    http = TestBed.inject(HttpTestingController);
    repo = TestBed.inject(HttpConsumablesRepository);
  });
  afterEach(() => {
    http.verify();
  });
  it('loads all states, reads an item and discovers definitions independently', () => {
    const received = vi.fn();
    repo.list().subscribe(received);
    http.expectOne({ method: 'GET', url: base }).flush({ data: [wire] });
    expect(received).toHaveBeenLastCalledWith([
      { ...wire, translations: [{ ...wire.translations[0], locale: SupportedLocale.English }] },
    ]);
    repo.detail(item.id).subscribe(received);
    http.expectOne({ method: 'GET', url: base + '/' + item.id }).flush({ data: wire });
    repo.definitions().subscribe(received);
    http
      .expectOne({ method: 'GET', url: base + '/effect-program' })
      .flush({ data: definitionFixture() });
    expect(received).toHaveBeenLastCalledWith(definitionFixture());
  });
  it('encodes the legacy English locale and sends only observed changes with the current version', () => {
    repo
      .change({
        kind: CatalogChange.Create,
        offer: {
          code: item.code,
          translations: item.translations,
          status: CatalogStatus.Draft,
          rarity: item.rarity,
          displayOrder: 0,
          coinPrice: 0,
          program: item.program,
          startsAt: null,
          endsAt: null,
        },
      })
      .subscribe();
    const create = http.expectOne({ method: 'POST', url: base });
    expect(create.request.body).toMatchObject({
      program: item.program,
      translations: [{ locale: 'it-IT' }, { locale: 'en-EN' }],
    });
    create.flush({ data: wire });
    repo
      .change({
        kind: CatalogChange.Edit,
        id: item.id,
        revision: { version: 4, coinPrice: 75, endsAt: null },
      })
      .subscribe();
    const patch = http.expectOne({ method: 'PATCH', url: base + '/' + item.id });
    expect(patch.request.body).toEqual({ version: 4, coinPrice: 75, endsAt: null });
    patch.flush({ data: wire });
  });
  it.each([
    [CatalogChange.Archive, ''],
    [CatalogChange.Detach, '/icon'],
  ] as const)('handles %s with a version query and an empty 204', (kind, suffix) => {
    const next = vi.fn();
    repo.change({ kind, id: item.id, version: 4 }).subscribe(next);
    const req = http.expectOne({
      method: 'DELETE',
      url: base + '/' + item.id + suffix + '?version=4',
    });
    expect(req.request.body).toBeNull();
    req.flush(null, { status: 204, statusText: 'No Content' });
    expect(next).toHaveBeenCalledWith(null);
  });
  it('reports revision conflicts without blindly retrying', () => {
    const error = vi.fn();
    repo
      .change({ kind: CatalogChange.Edit, id: item.id, revision: { version: 4, coinPrice: 0 } })
      .subscribe({ error });
    http
      .expectOne(base + '/' + item.id)
      .flush({ message: 'Conflict' }, { status: 409, statusText: 'Conflict' });
    expect(error).toHaveBeenCalledWith(expect.objectContaining({ code: 'conflict', status: 409 }));
  });
});
