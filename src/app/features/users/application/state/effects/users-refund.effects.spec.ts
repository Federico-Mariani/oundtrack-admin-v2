import { Actions } from '@ngrx/effects';
import type { Action } from '@ngrx/store';
import { Subject, throwError, of } from 'rxjs';
import { RequestErrorCode } from '@shared/state/request/request-error';
import type { RefundReceipt } from '../../../domain/models/refund-receipt.model';
import { refundPurchase } from './users-refund.effects';
import { UsersRefundActions } from '../actions/users-refund.actions';
describe('Economy side effects', () => {
  const command = { orderId: 'order', actorId: 'admin' };
  it('ignores repeated refund confirmations while a request is pending', () => {
    const request = new Subject<RefundReceipt>(),
      stream = new Subject<Action>(),
      send = vi.fn(() => request),
      next = vi.fn();
    const sub = refundPurchase(new Actions(stream), {
      refund: send,
    }).subscribe(next);
    stream.next(UsersRefundActions.requested({ command }));
    stream.next(UsersRefundActions.requested({ command }));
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
    expect(next).toHaveBeenCalledWith(UsersRefundActions.succeeded({ receipt }));
    sub.unsubscribe();
  });
  it('ignores a late result after leaving a player record', () => {
    const request = new Subject<RefundReceipt>();
    const stream = new Subject<Action>();
    const next = vi.fn();
    const sub = refundPurchase(new Actions(stream), { refund: () => request }).subscribe(next);
    stream.next(UsersRefundActions.requested({ command }));
    stream.next(UsersRefundActions.reset());
    request.error(new Error('late response'));
    expect(next).not.toHaveBeenCalled();
    sub.unsubscribe();
  });
  it('preserves failures without replaying writes', () => {
    const error = { code: RequestErrorCode.Server, status: 503 };
    const fail = () => throwError(() => error),
      repo = { refund: fail },
      next = vi.fn();
    refundPurchase(new Actions(of(UsersRefundActions.requested({ command }))), repo).subscribe(
      next,
    );
    expect(next.mock.calls).toEqual([[UsersRefundActions.failed({ error })]]);
  });
});
