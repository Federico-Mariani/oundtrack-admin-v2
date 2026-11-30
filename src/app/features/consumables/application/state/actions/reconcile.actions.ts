import { createRequestActions } from '@shared/state/ngrx/create-request-actions';
import type { RequestError } from '@shared/state/request/request-error';
import { CONSUMABLES_STATE } from '../consumables-state-definition';
import { ConsumablesOperation } from '../consumables-request-operation';
import type { WalletReconciliation } from '../../../domain/models/wallet-reconciliation.model';
export const ReconcileActions = createRequestActions<
  { readonly userId: string },
  { readonly audit: WalletReconciliation },
  { readonly error: RequestError }
>(CONSUMABLES_STATE.source, ConsumablesOperation.Reconcile);
