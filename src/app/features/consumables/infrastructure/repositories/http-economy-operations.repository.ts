import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { defer, map, throwError, type Observable } from 'rxjs';
import { environment } from '@environments/environment';
import type { ApiResponse } from '@app/core/http/api-response';
import { mapHttpFailure } from '@app/core/http/map-http-failure';
import { RequestErrorCode } from '@shared/state/request/request-error';
import type { RefundPurchaseCommand } from '../../application/commands/refund-purchase.command';
import type { EconomyOperationsPort } from '../../application/ports/economy-operations.port';
import type { RefundReceipt } from '../../domain/models/refund-receipt.model';
import type { WalletReconciliation } from '../../domain/models/wallet-reconciliation.model';
import { CONSUMABLES_ENDPOINT } from '../endpoints/consumables-endpoint';
import { RefundAttemptKeys } from '../storage/refund-attempt-keys';
@Injectable()
export class HttpEconomyOperationsRepository implements EconomyOperationsPort {
  private readonly http = inject(HttpClient);
  private readonly keys = inject(RefundAttemptKeys);
  refund({ actorId, orderId }: RefundPurchaseCommand): Observable<RefundReceipt> {
    return defer(() => {
      const idempotencyKey = this.keys.forOrder(actorId, orderId);
      if (!idempotencyKey)
        return throwError(() => ({
          code: RequestErrorCode.Unknown,
          fieldErrors: { idempotencyKey: [] },
        }));
      return this.http
        .post<ApiResponse<RefundReceipt>>(
          CONSUMABLES_ENDPOINT + '/purchases/' + encodeURIComponent(orderId) + '/refund',
          { idempotencyKey },
        )
        .pipe(
          map(({ data }) => ({
            orderId: data.orderId,
            originalOrderId: data.originalOrderId,
            quantity: data.quantity,
            unitPrice: data.unitPrice,
            total: data.total,
            balanceAfter: data.balanceAfter,
            createdAt: data.createdAt,
            item: { code: data.item.code, version: data.item.version },
          })),
          mapHttpFailure(),
        );
    });
  }
  reconcile(userId: string): Observable<WalletReconciliation> {
    return this.http
      .get<ApiResponse<WalletReconciliation>>(
        environment.apiUrl +
          '/admin/economy/users/' +
          encodeURIComponent(userId) +
          '/reconciliation',
      )
      .pipe(
        map((r) => r.data),
        mapHttpFailure(),
      );
  }
}
