import { SupportedLocale } from '@shared/localization/supported-locale';
import {
  CatalogChange,
  type CatalogChangeCommand,
  type OfferSettings,
} from '../../application/commands/catalog-change.command';
import { CatalogRarity } from '../../domain/models/catalog-rarity.model';
import { editableStatuses } from '../../domain/models/catalog-status.model';
import type { CatalogTranslation } from '../../domain/models/catalog-translation.model';
import type { Consumable } from '../../domain/models/consumable.model';
import type { EffectDefinition } from '../../domain/models/effect-definition.model';
import { SUPPORTED_EFFECT_SCHEMA } from '../../domain/models/effect-program.model';
import { satisfiesSchema } from '../../domain/policies/effect-program-schema.policy';
import { programIssue } from '../../domain/policies/effect-program-validation.policy';
import { localOfferDate, type OfferDraft } from './offer-draft.form';
import { changedOfferFields } from './offer-revision.form';
export const CATALOG_NUMBER_LIMIT = 1_000_000;
export type OfferErrors = Partial<
  Record<keyof OfferDraft | 'program.category' | 'program.priority', string>
>;
export interface OfferAssessment {
  readonly errors: OfferErrors;
  readonly command: CatalogChangeCommand | null;
}
function inRange(text: string, min: number, max: number): boolean {
  return (
    /^\d+$/.test(text) &&
    Number.isSafeInteger(Number(text)) &&
    Number(text) >= min &&
    Number(text) <= max
  );
}
function parseTime(text: string, original: number | null): number | null {
  if (!text) return null;
  const normalized =
    text.length === 16
      ? text + ':00.000'
      : text.includes('.')
        ? text.padEnd(23, '0')
        : text + '.000';
  if (original !== null && localOfferDate(original) === normalized) return original;
  const value = new Date(text).getTime();
  return Number.isFinite(value) && localOfferDate(value) === normalized ? value : NaN;
}
export function assessOffer(
  draft: OfferDraft,
  item: Consumable | null,
  definition?: EffectDefinition,
): OfferAssessment {
  const errors: OfferErrors = {};
  if (!/^[a-z][a-z0-9_]{1,63}$/.test(draft.code)) errors.code = 'code';
  const issue =
    !definition || (item?.schemaVersion ?? SUPPORTED_EFFECT_SCHEMA) !== SUPPORTED_EFFECT_SCHEMA
      ? 'unsupportedProgram'
      : programIssue(draft.program, definition);
  if (definition) {
    for (const field of ['category', 'priority'] as const) {
      const fieldSchema = definition.schema.properties?.[field];
      if (fieldSchema && !satisfiesSchema(definition.schema, fieldSchema, draft.program[field])) {
        errors[`program.${field}`] = 'invalid';
      }
    }
  }
  if (issue && !errors['program.category'] && !errors['program.priority']) errors.program = issue;
  const rarity = Object.values(CatalogRarity).find((v) => v === draft.rarity),
    status = editableStatuses(item?.status).find((v) => v === draft.status);
  if (!rarity) errors.rarity = 'invalid';
  if (!status) errors.status = 'invalid';
  for (const key of ['coinPrice', 'displayOrder'] as const)
    if (!inRange(draft[key], 0, CATALOG_NUMBER_LIMIT)) errors[key] = 'integer';
  const texts: Array<CatalogTranslation> = [
    {
      locale: SupportedLocale.English,
      name: draft.englishName.trim(),
      description: draft.englishDescription.trim(),
    },
  ];
  const hasItalian = Boolean(draft.italianName.trim() || draft.italianDescription.trim());
  for (const key of [
    'englishName',
    'englishDescription',
    'italianName',
    'italianDescription',
  ] as const) {
    if (key.startsWith('italian') && !hasItalian) continue;
    const text = draft[key].trim(),
      limit = key.endsWith('Name') ? 100 : 600;
    if (!text) errors[key] = 'required';
    else if (text.length > limit) errors[key] = limit === 100 ? 'nameLength' : 'descriptionLength';
  }
  if (hasItalian)
    texts.push({
      locale: SupportedLocale.Italian,
      name: draft.italianName.trim(),
      description: draft.italianDescription.trim(),
    });
  const start = parseTime(draft.startsAt, item?.startsAt ?? null),
    end = parseTime(draft.endsAt, item?.endsAt ?? null);
  if (start !== null && !Number.isFinite(start)) errors.startsAt = 'date';
  if (end !== null && !Number.isFinite(end)) errors.endsAt = 'date';
  if (start !== null && end !== null && start >= end) errors.endsAt = 'window';
  if (Object.keys(errors).length || !definition || !status || !rarity)
    return { errors, command: null };
  const settings: OfferSettings = {
    translations: texts,
    rarity,
    status,
    coinPrice: Number(draft.coinPrice),
    displayOrder: Number(draft.displayOrder),
    program: draft.program,
    startsAt: start === null ? null : new Date(start).toISOString(),
    endsAt: end === null ? null : new Date(end).toISOString(),
  };
  if (!item)
    return {
      errors,
      command: {
        kind: CatalogChange.Create,
        offer: { code: draft.code, ...settings },
      },
    };
  const revision = changedOfferFields(item, settings);
  return {
    errors,
    command:
      Object.keys(revision).length > 1 ? { kind: CatalogChange.Edit, id: item.id, revision } : null,
  };
}
