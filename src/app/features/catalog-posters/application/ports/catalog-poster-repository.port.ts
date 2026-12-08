import type { Observable } from 'rxjs';
import type { CatalogPosterOptionsModel } from '../../domain/models/catalog-poster-options.model';
import type { SelectCatalogPosterCommand } from '../commands/select-catalog-poster.command';
import type { CatalogPosterTargetQuery } from '../queries/catalog-poster-target.query';

export interface CatalogPosterRepositoryPort {
  getOptions(target: CatalogPosterTargetQuery): Observable<CatalogPosterOptionsModel>;
  selectPoster(command: SelectCatalogPosterCommand): Observable<void>;
}
