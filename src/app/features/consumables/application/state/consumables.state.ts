import type { RequestError } from '@shared/state/request/request-error';
import type { RequestState } from '@shared/state/request/request-state';
import { idleRequest } from '@shared/state/request/request-state.transitions';
import type { Consumable } from '../../domain/models/consumable.model';
import type { EffectDefinition } from '../../domain/models/effect-definition.model';
import type { IconUploadProgress } from '../../application/workflows/icon-upload.phase';
export interface ConsumablesState {
  readonly items: ReadonlyArray<Consumable>;
  readonly definitions: EffectDefinition | null;
  readonly item: Consumable | null;
  readonly savedItem: Consumable | null;
  readonly progress: IconUploadProgress | null;
  readonly catalogRequest: RequestState<RequestError>;
  readonly definitionsRequest: RequestState<RequestError>;
  readonly detailRequest: RequestState<RequestError>;
  readonly changeRequest: RequestState<RequestError>;
  readonly iconRequest: RequestState<RequestError>;
}
export const initialState: ConsumablesState = {
  items: [],
  definitions: null,
  item: null,
  savedItem: null,
  progress: null,
  catalogRequest: idleRequest(),
  definitionsRequest: idleRequest(),
  detailRequest: idleRequest(),
  changeRequest: idleRequest(),
  iconRequest: idleRequest(),
};
