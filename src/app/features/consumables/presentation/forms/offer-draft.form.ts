import { SupportedLocale } from '@shared/localization/supported-locale';
import { CatalogStatus } from '../../domain/models/catalog-status.model';
import { CatalogRarity } from '../../domain/models/catalog-rarity.model';
import type { Consumable } from '../../domain/models/consumable.model';
import type { EffectDefinition } from '../../domain/models/effect-definition.model';
export interface OfferDraft {
  code: string;
  effectType: string;
  rarity: string;
  status: string;
  coinPrice: string;
  displayOrder: string;
  durationMs: string;
  startsAt: string;
  endsAt: string;
  englishName: string;
  englishDescription: string;
  italianName: string;
  italianDescription: string;
}
export function localOfferDate(timestamp: number | null): string {
  if (timestamp === null) return '';
  const date = new Date(timestamp);
  return new Date(timestamp - date.getTimezoneOffset() * 60000).toISOString().slice(0, -1);
}
export function offerDraft(item: Consumable | null, definition?: EffectDefinition): OfferDraft {
  const en = item?.translations.find((t) => t.locale === SupportedLocale.English),
    it = item?.translations.find((t) => t.locale === SupportedLocale.Italian);
  return {
    code: item?.code ?? '',
    effectType: item?.effectType ?? definition?.effectType ?? '',
    rarity: item?.rarity ?? CatalogRarity.Common,
    status: item?.status ?? CatalogStatus.Draft,
    coinPrice: String(item?.coinPrice ?? 0),
    displayOrder: String(item?.displayOrder ?? 0),
    durationMs: String(item?.effectConfig.durationMs ?? definition?.defaultMs ?? 0),
    startsAt: localOfferDate(item?.startsAt ?? null),
    endsAt: localOfferDate(item?.endsAt ?? null),
    englishName: en?.name ?? '',
    englishDescription: en?.description ?? '',
    italianName: it?.name ?? '',
    italianDescription: it?.description ?? '',
  };
}
