import { fromApiLocale, toApiLocale } from '@app/core/http/api-locale.mapper';
import type { CatalogItemDto } from '../api/catalog-item.dto';
import type { Consumable } from '../../domain/models/consumable.model';
import type { NewOffer, OfferRevision } from '../../application/commands/catalog-change.command';
export function toConsumable(dto: CatalogItemDto): Consumable {
  return {
    ...dto,
    iconUrl: dto.iconUrl ?? null,
    translations: dto.translations.map((t) => ({ ...t, locale: fromApiLocale(t.locale) })),
  };
}
export function catalogPayload(command: NewOffer | OfferRevision): object {
  return command.translations
    ? {
        ...command,
        translations: command.translations.map((t) => ({ ...t, locale: toApiLocale(t.locale) })),
      }
    : command;
}
