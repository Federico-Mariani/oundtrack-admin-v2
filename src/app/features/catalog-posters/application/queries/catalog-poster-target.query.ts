import type { SupportedLocale } from '@shared/localization/supported-locale';
import type { CatalogPosterOwnerType } from '../../domain/values/catalog-poster-owner-type';

export interface CatalogPosterTargetQuery {
  readonly id: string;
  readonly type: CatalogPosterOwnerType;
  readonly locale: SupportedLocale;
}
