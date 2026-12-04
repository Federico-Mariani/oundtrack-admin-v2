import { createRequestActions } from '@shared/state/ngrx/create-request-actions';
import type { RequestError } from '@shared/state/request/request-error';
import { USERS_STATE_DEFINITION } from '../users-state-definition';
import { UsersRequestOperation } from '../users-request-operation';
import type { RefundPurchaseCommand } from '../../commands/refund-purchase.command';
import type { RefundReceipt } from '../../../domain/models/refund-receipt.model';
export const UsersRefundActions = createRequestActions<
  { readonly command: RefundPurchaseCommand },
  { readonly receipt: RefundReceipt },
  { readonly error: RequestError }
>(USERS_STATE_DEFINITION.source, UsersRequestOperation.Refund);
