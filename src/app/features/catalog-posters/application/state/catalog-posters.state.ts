import type { RequestError } from '@shared/state/request/request-error';
import type { RequestState } from '@shared/state/request/request-state';
import { idleRequest } from '@shared/state/request/request-state.transitions';
import type { CatalogPosterOptionsModel } from '../../domain/models/catalog-poster-options.model';

export interface CatalogPostersState {
  readonly options: CatalogPosterOptionsModel | null;
  readonly loadRequest: RequestState<RequestError>;
  readonly selectRequest: RequestState<RequestError>;
}

export const initialCatalogPostersState: CatalogPostersState = {
  options: null,
  loadRequest: idleRequest(),
  selectRequest: idleRequest(),
};
