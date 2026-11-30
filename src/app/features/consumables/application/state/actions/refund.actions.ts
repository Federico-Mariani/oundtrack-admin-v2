import { createRequestActions } from '@shared/state/ngrx/create-request-actions';
import type { RequestError } from '@shared/state/request/request-error';
import { CONSUMABLES_STATE } from '../consumables-state-definition';
import { ConsumablesOperation } from '../consumables-request-operation';
import type { RefundPurchaseCommand } from '../../commands/refund-purchase.command';
import type { RefundReceipt } from '../../../domain/models/refund-receipt.model';
export const RefundActions = createRequestActions<
  { readonly command: RefundPurchaseCommand },
  { readonly receipt: RefundReceipt },
  { readonly error: RequestError }
>(CONSUMABLES_STATE.source, ConsumablesOperation.Refund);
