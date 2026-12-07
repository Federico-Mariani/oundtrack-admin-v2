import type { CatalogPosterOptionsModel } from '../../domain/models/catalog-poster-options.model';
import type { CatalogPosterOptionsResponseDto } from '../api/catalog-poster-options-response.dto';

export function toCatalogPosterOptions(
  dto: CatalogPosterOptionsResponseDto,
): CatalogPosterOptionsModel {
  return {
    currentUrl: dto.currentUrl,
    currentSourcePath: dto.currentSourcePath,
    currentStored: dto.currentStored,
    revision: dto.revision,
    options: dto.options.map(({ path, previewUrl, width, height }) => ({
      path,
      previewUrl,
      width,
      height,
    })),
  };
}
