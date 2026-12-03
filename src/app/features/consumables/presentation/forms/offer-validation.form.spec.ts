import { SupportedLocale } from '@shared/localization/supported-locale';
import { CatalogChange } from '../../application/commands/catalog-change.command';
import { CatalogStatus } from '../../domain/models/catalog-status.model';
import {
  consumableFixture,
  definitionFixture,
  programFixture,
} from '../../testing/catalog.fixtures';
import { offerDraft } from './offer-draft.form';
import { assessOffer } from './offer-validation.form';
describe('Catalog form contract', () => {
  const def = definitionFixture();
  it('preserves the timeline, translation order and sub-minute timestamps on a no-op', () => {
    const item = consumableFixture();
    expect(assessOffer(offerDraft(item), item, def)).toEqual({ errors: {}, command: null });
  });
  it('patches only the changes and explicitly clears an offer bound', () => {
    const item = consumableFixture();
    expect(
      assessOffer({ ...offerDraft(item), coinPrice: '0', startsAt: '' }, item, def).command,
    ).toEqual({
      kind: CatalogChange.Edit,
      id: item.id,
      revision: { version: 4, coinPrice: 0, startsAt: null },
    });
  });
  it('patches a changed timeline atomically and leaves offer settings untouched', () => {
    const item = consumableFixture();
    const program = { ...item.program, priority: 3 };
    expect(assessOffer({ ...offerDraft(item), program }, item, def).command).toEqual({
      kind: CatalogChange.Edit,
      id: item.id,
      revision: { version: item.version, program },
    });
  });
  it('replaces the full translation set when Italian is removed', () => {
    const item = consumableFixture();
    expect(
      assessOffer({ ...offerDraft(item), italianName: '', italianDescription: '' }, item, def)
        .command,
    ).toMatchObject({
      revision: {
        version: 4,
        translations: [
          { locale: SupportedLocale.English, name: 'Filter', description: 'Filtered audio' },
        ],
      },
    });
  });
  it('validates bilingual pairs, number limits, state transitions and exclusive end times', () => {
    const item = consumableFixture(),
      draft = {
        ...offerDraft(item),
        italianDescription: ' ',
        englishName: '',
        status: CatalogStatus.Draft,
        displayOrder: '1000001',
        program: { ...item.program, cues: [] },
        coinPrice: '1.2',
        endsAt: offerDraft(item).startsAt,
      };
    expect(assessOffer(draft, item, def)).toEqual({
      command: null,
      errors: {
        italianDescription: 'required',
        englishName: 'required',
        status: 'invalid',
        displayOrder: 'integer',
        program: 'emptyProgram',
        coinPrice: 'integer',
        endsAt: 'window',
      },
    });
  });
  it('never reactivates an archived item or submits an unknown schema', () => {
    const item = { ...consumableFixture(), status: CatalogStatus.Archived };
    expect(
      assessOffer({ ...offerDraft(item), status: CatalogStatus.Active }, item, def).command,
    ).toBeNull();
    expect(
      assessOffer(offerDraft(item), item, { ...def, schemaVersion: 1 }).errors.program,
    ).toBeTruthy();
  });
  it('creates a draft with a program with a required English fallback', () => {
    const draft = {
      ...offerDraft(null),
      code: 'soft_filter',
      program: programFixture(),
      englishName: ' Filter ',
      englishDescription: 'Filtered audio',
    };
    expect(assessOffer(draft, null, def).command).toMatchObject({
      kind: CatalogChange.Create,
      offer: {
        code: 'soft_filter',
        status: CatalogStatus.Draft,
        program: programFixture(),
        translations: [
          { locale: SupportedLocale.English, name: 'Filter', description: 'Filtered audio' },
        ],
      },
    });
  });
  it('rejects invalid local times rather than changing the day and accepts minute-precision inputs', () => {
    const item = consumableFixture(),
      draft = offerDraft(item);
    expect(assessOffer({ ...draft, startsAt: '2026-02-31T02:00' }, item, def).errors.startsAt).toBe(
      'date',
    );
    expect(
      assessOffer({ ...draft, startsAt: '2026-02-28T02:00' }, item, def).errors.startsAt,
    ).toBeUndefined();
  });
});
