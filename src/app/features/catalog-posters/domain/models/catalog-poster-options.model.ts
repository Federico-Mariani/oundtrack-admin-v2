import type { CatalogPosterOptionModel } from './catalog-poster-option.model';

export interface CatalogPosterOptionsModel {
  readonly currentUrl: string | null;
  readonly currentSourcePath: string | null;
  readonly currentStored: boolean;
  readonly revision: string;
  readonly options: ReadonlyArray<CatalogPosterOptionModel>;
}
