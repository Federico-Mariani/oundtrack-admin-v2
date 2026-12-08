import { createRequestActions } from '@shared/state/ngrx/create-request-actions';
import type { RequestError } from '@shared/state/request/request-error';
import type { SelectCatalogPosterCommand } from '../../commands/select-catalog-poster.command';
import { CatalogPostersRequestOperation } from '../catalog-posters-request-operation';
import { CATALOG_POSTERS_STATE_DEFINITION } from '../catalog-posters-state-definition';

export const CatalogPostersSelectActions = createRequestActions<
  { readonly command: SelectCatalogPosterCommand },
  null,
  { readonly error: RequestError }
>(CATALOG_POSTERS_STATE_DEFINITION.source, CatalogPostersRequestOperation.Select, {
  requested: true,
  succeeded: false,
  failed: true,
});
