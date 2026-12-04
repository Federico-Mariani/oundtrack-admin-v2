import { RequestErrorCode } from '@shared/state/request/request-error';
import { RequestStatus } from '@shared/state/request/request-status';
import { UsersEconomyActions } from './actions/users-economy.actions';
import { UsersRefundActions } from './actions/users-refund.actions';
import { usersReducer } from './users.reducer';
import { initialUsersState } from './users.state';

describe('Player refund state', () => {
  it('keeps wallet verification independent and clears the refund record when leaving', () => {
    const wallet = { balance: 10, latestBalance: 10, ledgerSum: 10, reconciled: true };
    const command = { orderId: 'original', actorId: 'operator' };
    const receipt = {
      orderId: 'refund',
      originalOrderId: command.orderId,
      total: 5,
      quantity: 1,
      unitPrice: 5,
      balanceAfter: 15,
      createdAt: 12,
      item: { code: 'shield', version: 1 },
    };
    const loading = usersReducer(
      initialUsersState,
      UsersEconomyActions.requested({ id: 'player' }),
    );
    const pending = usersReducer(loading, UsersRefundActions.requested({ command }));
    const verified = usersReducer(pending, UsersEconomyActions.succeeded({ result: wallet }));
    expect(verified.refundRequest.status).toBe(RequestStatus.Pending);
    const failed = usersReducer(
      verified,
      UsersRefundActions.failed({ error: { code: RequestErrorCode.Conflict } }),
    );
    expect(failed.economy).toBe(wallet);
    expect(failed.economyRequest.status).toBe(RequestStatus.Success);
    expect(failed.refundRequest.error?.code).toBe(RequestErrorCode.Conflict);
    const done = usersReducer(verified, UsersRefundActions.succeeded({ receipt }));
    const reset = usersReducer(done, UsersRefundActions.reset());
    expect(reset.receipt).toBeNull();
    expect(reset.refundRequest.status).toBe(RequestStatus.Idle);
  });
});
