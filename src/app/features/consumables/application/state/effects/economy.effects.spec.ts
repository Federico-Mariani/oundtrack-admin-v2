import { Actions } from '@ngrx/effects';
import type { Action } from '@ngrx/store';
import { Subject, throwError, EMPTY, of } from 'rxjs';
import { RequestErrorCode } from '@shared/state/request/request-error';
import type { RefundReceipt } from '../../../domain/models/refund-receipt.model';
import { refundPurchase, reconcileWallet } from './economy.effects';
import { uploadIcon } from './icon.effects';
import { RefundActions } from '../actions/refund.actions';
import { ReconcileActions } from '../actions/reconcile.actions';
import { IconActions } from '../actions/icon.actions';
describe('Economy side effects', () => {
  const command = { orderId: 'order', actorId: 'admin' };
  it('ignores repeated refund confirmations while a request is pending', () => {
    const request = new Subject<RefundReceipt>(),
      stream = new Subject<Action>(),
      send = vi.fn(() => request),
      next = vi.fn();
    const sub = refundPurchase(new Actions(stream), {
      refund: send,
      reconcile: () => EMPTY,
    }).subscribe(next);
    stream.next(RefundActions.requested({ command }));
    stream.next(RefundActions.requested({ command }));
    expect(send).toHaveBeenCalledTimes(1);
    const receipt: RefundReceipt = {
      orderId: 'refund',
      originalOrderId: 'order',
      unitPrice: 25,
      quantity: 2,
      total: 50,
      balanceAfter: 100,
      createdAt: 3,
      item: { code: 'shield', version: 1 },
    };
    request.next(receipt);
    request.complete();
    expect(next).toHaveBeenCalledWith(RefundActions.succeeded({ receipt }));
    sub.unsubscribe();
  });
  it('preserves failures without replaying writes', () => {
    const error = { code: RequestErrorCode.Server, status: 503 };
    const fail = () => throwError(() => error),
      repo = { refund: fail, reconcile: fail },
      next = vi.fn();
    refundPurchase(new Actions(of(RefundActions.requested({ command }))), repo).subscribe(next);
    reconcileWallet(new Actions(of(ReconcileActions.requested({ userId: 'u' }))), repo).subscribe(
      next,
    );
    uploadIcon(
      new Actions(of(IconActions.requested({ command: { id: 'item', fileKey: 'local' } }))),
      { upload: fail },
    ).subscribe(next);
    expect(next.mock.calls).toEqual([
      [RefundActions.failed({ error })],
      [ReconcileActions.failed({ error })],
      [IconActions.failed({ error })],
    ]);
  });
});
