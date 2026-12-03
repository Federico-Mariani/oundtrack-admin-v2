import type { Action } from '@ngrx/store';
import { Actions } from '@ngrx/effects';
import { Subject, throwError, of } from 'rxjs';
import { RequestErrorCode } from '@shared/state/request/request-error';
import type { ConsumablesRepositoryPort } from '../../ports/consumables-repository.port';
import type { Consumable } from '../../../domain/models/consumable.model';
import { CatalogChange } from '../../commands/catalog-change.command';
import { CatalogActions } from '../actions/catalog.actions';
import { DetailActions } from '../actions/detail.actions';
import { DefinitionsActions } from '../actions/definitions.actions';
import { ChangeActions } from '../actions/change.actions';
import { loadCatalog, loadDetail, loadDefinitions } from './catalog.effects';
import { applyChange } from './catalog-change.effects';
import { consumableFixture } from '../../../testing/catalog.fixtures';
describe('Catalog requests', () => {
  const error = { code: RequestErrorCode.Forbidden };
  const failure = () => throwError(() => error);
  const repository: ConsumablesRepositoryPort = {
    list: failure,
    detail: failure,
    definitions: failure,
    change: failure,
  };
  it('routes failures to their own request states', () => {
    const next = vi.fn();
    loadCatalog(new Actions(of(CatalogActions.requested())), repository).subscribe(next);
    loadDefinitions(new Actions(of(DefinitionsActions.requested())), repository).subscribe(next);
    loadDetail(new Actions(of(DetailActions.requested({ id: 'missing' }))), repository).subscribe(
      next,
    );
    applyChange(
      new Actions(
        of(
          ChangeActions.requested({
            command: { kind: CatalogChange.Archive, id: 'item', version: 7 },
          }),
        ),
      ),
      repository,
    ).subscribe(next);
    expect(next.mock.calls).toEqual([
      [CatalogActions.failed({ error })],
      [DefinitionsActions.failed({ error })],
      [DetailActions.failed({ error })],
      [ChangeActions.failed({ error })],
    ]);
  });
  it('ignores a late response from a closed dialog', () => {
    const stream = new Subject<Action>(),
      first = new Subject<Consumable>(),
      second = new Subject<Consumable>(),
      get = vi
        .fn<ConsumablesRepositoryPort['detail']>()
        .mockReturnValueOnce(first)
        .mockReturnValueOnce(second),
      next = vi.fn();
    const sub = loadDetail(new Actions(stream), { ...repository, detail: get }).subscribe(next);
    stream.next(DetailActions.requested({ id: 'a' }));
    stream.next(DetailActions.reset());
    stream.next(DetailActions.requested({ id: 'b' }));
    first.next({ ...consumableFixture(), id: 'a' });
    const item = { ...consumableFixture(), id: 'b' };
    second.next(item);
    expect(next.mock.calls).toEqual([[DetailActions.succeeded({ item })]]);
    sub.unsubscribe();
  });
});
