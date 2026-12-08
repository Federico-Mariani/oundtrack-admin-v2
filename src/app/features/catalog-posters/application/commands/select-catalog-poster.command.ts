import type { CatalogPosterTargetQuery } from '../queries/catalog-poster-target.query';

export interface SelectCatalogPosterCommand {
  readonly target: CatalogPosterTargetQuery;
  readonly expectedRevision: string;
  readonly path: string;
}
