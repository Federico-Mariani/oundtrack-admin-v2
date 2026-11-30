import { createEmptyRequestActions } from '@shared/state/ngrx/create-request-actions';
import type { RequestError } from '@shared/state/request/request-error';
import { CONSUMABLES_STATE } from '../consumables-state-definition';
import { ConsumablesOperation } from '../consumables-request-operation';
import type { EffectDefinition } from '../../../domain/models/effect-definition.model';
export const DefinitionsActions = createEmptyRequestActions<
  { readonly definitions: ReadonlyArray<EffectDefinition> },
  { readonly error: RequestError }
>(CONSUMABLES_STATE.source, ConsumablesOperation.Definitions);
