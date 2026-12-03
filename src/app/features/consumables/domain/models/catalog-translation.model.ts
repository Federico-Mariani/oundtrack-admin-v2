import type { SupportedLocale } from '@shared/localization/supported-locale';
export interface CatalogTranslation {
  readonly locale: SupportedLocale;
  readonly name: string;
  readonly description: string;
}
