import { createRequestActions } from '@shared/state/ngrx/create-request-actions';
import type { RequestError } from '@shared/state/request/request-error';
import type { CatalogPosterTargetQuery } from '../../queries/catalog-poster-target.query';
import type { CatalogPosterOptionsModel } from '../../../domain/models/catalog-poster-options.model';
import { CatalogPostersRequestOperation } from '../catalog-posters-request-operation';
import { CATALOG_POSTERS_STATE_DEFINITION } from '../catalog-posters-state-definition';

export const CatalogPostersLoadActions = createRequestActions<
  { readonly target: CatalogPosterTargetQuery },
  { readonly options: CatalogPosterOptionsModel },
  { readonly error: RequestError }
>(CATALOG_POSTERS_STATE_DEFINITION.source, CatalogPostersRequestOperation.Load);
