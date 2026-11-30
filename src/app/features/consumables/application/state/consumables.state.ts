import type { RequestError } from '@shared/state/request/request-error';
import type { RequestState } from '@shared/state/request/request-state';
import { idleRequest } from '@shared/state/request/request-state.transitions';
import type { Consumable } from '../../domain/models/consumable.model';
import type { EffectDefinition } from '../../domain/models/effect-definition.model';
import type { RefundReceipt } from '../../domain/models/refund-receipt.model';
import type { WalletReconciliation } from '../../domain/models/wallet-reconciliation.model';
import type { IconUploadProgress } from '../../application/workflows/icon-upload.phase';
export interface ConsumablesState {
  readonly items: ReadonlyArray<Consumable>;
  readonly definitions: ReadonlyArray<EffectDefinition>;
  readonly item: Consumable | null;
  readonly savedItem: Consumable | null;
  readonly receipt: RefundReceipt | null;
  readonly audit: WalletReconciliation | null;
  readonly progress: IconUploadProgress | null;
  readonly catalogRequest: RequestState<RequestError>;
  readonly definitionsRequest: RequestState<RequestError>;
  readonly detailRequest: RequestState<RequestError>;
  readonly changeRequest: RequestState<RequestError>;
  readonly iconRequest: RequestState<RequestError>;
  readonly refundRequest: RequestState<RequestError>;
  readonly reconcileRequest: RequestState<RequestError>;
}
export const initialState: ConsumablesState = {
  items: [],
  definitions: [],
  item: null,
  savedItem: null,
  receipt: null,
  audit: null,
  progress: null,
  catalogRequest: idleRequest(),
  definitionsRequest: idleRequest(),
  detailRequest: idleRequest(),
  changeRequest: idleRequest(),
  iconRequest: idleRequest(),
  refundRequest: idleRequest(),
  reconcileRequest: idleRequest(),
};
