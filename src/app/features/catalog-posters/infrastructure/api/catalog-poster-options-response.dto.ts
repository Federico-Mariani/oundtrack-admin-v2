import type { CatalogPosterOptionResponseDto } from './catalog-poster-option-response.dto';

export interface CatalogPosterOptionsResponseDto {
  readonly currentUrl: string | null;
  readonly currentSourcePath: string | null;
  readonly currentStored: boolean;
  readonly revision: string;
  readonly options: ReadonlyArray<CatalogPosterOptionResponseDto>;
}
