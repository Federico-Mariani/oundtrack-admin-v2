import { SupportedLocale } from '@shared/localization/supported-locale';
import type { Consumable } from '../../domain/models/consumable.model';

export function consumableName(item: Consumable, locale: SupportedLocale): string {
  return (
    item.translations.find((translation) => translation.locale === locale)?.name ??
    item.translations.find((translation) => translation.locale === SupportedLocale.English)?.name ??
    item.code
  );
}
