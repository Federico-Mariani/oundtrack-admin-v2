import type {
  OfferRevision,
  OfferSettings,
} from '../../application/commands/catalog-change.command';
import type { Consumable } from '../../domain/models/consumable.model';
export function changedOfferFields(
  item: Consumable,
  next: OfferSettings,
  defaultDuration: number,
): OfferRevision {
  const changed =
    item.translations.length !== next.translations.length ||
    next.translations.some(
      (t) =>
        !item.translations.some(
          (c) => c.locale === t.locale && c.name === t.name && c.description === t.description,
        ),
    );
  return {
    version: item.version,
    ...(changed ? { translations: next.translations } : {}),
    ...(item.coinPrice !== next.coinPrice ? { coinPrice: next.coinPrice } : {}),
    ...(item.displayOrder !== next.displayOrder ? { displayOrder: next.displayOrder } : {}),
    ...(item.rarity !== next.rarity ? { rarity: next.rarity } : {}),
    ...(item.status !== next.status ? { status: next.status } : {}),
    ...((item.effectConfig.durationMs ?? defaultDuration) !== next.effectConfig.durationMs
      ? { effectConfig: next.effectConfig }
      : {}),
    ...((item.startsAt === null ? null : new Date(item.startsAt).toISOString()) !== next.startsAt
      ? { startsAt: next.startsAt }
      : {}),
    ...((item.endsAt === null ? null : new Date(item.endsAt).toISOString()) !== next.endsAt
      ? { endsAt: next.endsAt }
      : {}),
  };
}
