import { createRequestActions } from '@shared/state/ngrx/create-request-actions';
import type { RequestError } from '@shared/state/request/request-error';
import { CONSUMABLES_STATE } from '../consumables-state-definition';
import { ConsumablesOperation } from '../consumables-request-operation';
import type { Consumable } from '../../../domain/models/consumable.model';
import type { CatalogChangeCommand } from '../../commands/catalog-change.command';
export const ChangeActions = createRequestActions<
  { readonly command: CatalogChangeCommand },
  { readonly savedItem: Consumable | null },
  { readonly error: RequestError }
>(CONSUMABLES_STATE.source, ConsumablesOperation.Change);
