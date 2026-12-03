import type { Observable } from 'rxjs';
import type { RefundPurchaseCommand } from '../commands/refund-purchase.command';
import type { WalletReconciliation } from '../../domain/models/wallet-reconciliation.model';
import type { RefundReceipt } from '../../domain/models/refund-receipt.model';
export interface EconomyOperationsPort {
  refund(command: RefundPurchaseCommand): Observable<RefundReceipt>;
  reconcile(userId: string): Observable<WalletReconciliation>;
}
