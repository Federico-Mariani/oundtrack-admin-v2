import type { CatalogPosterTargetQuery } from '../../../application/queries/catalog-poster-target.query';

export interface CatalogPostersModalParams {
  readonly target: CatalogPosterTargetQuery;
  readonly title: string;
  readonly languageLabel: string;
}
