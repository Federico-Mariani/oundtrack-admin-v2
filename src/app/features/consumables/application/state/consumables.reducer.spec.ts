import { RequestErrorCode } from '@shared/state/request/request-error';
import { RequestStatus } from '@shared/state/request/request-status';
import { initialState } from './consumables.state';
import { consumablesReducer } from './consumables.reducer';
import { CatalogActions } from './actions/catalog.actions';
import { ReconcileActions } from './actions/reconcile.actions';
import { RefundActions } from './actions/refund.actions';
import { IconActions, iconProgressed } from './actions/icon.actions';
import { IconUploadPhase } from '../workflows/icon-upload.phase';
describe('Independent catalog and economy requests', () => {
  it('keeps catalog reads pending and isolates finance failures', () => {
    const listing = consumablesReducer(initialState, CatalogActions.requested()),
      pending = consumablesReducer(
        listing,
        RefundActions.requested({ command: { actorId: 'admin', orderId: 'order' } }),
      ),
      audited = consumablesReducer(
        pending,
        ReconcileActions.succeeded({
          audit: { balance: 10, latestBalance: 8, ledgerSum: 8, reconciled: false },
        }),
      ),
      failed = consumablesReducer(
        audited,
        RefundActions.failed({ error: { code: RequestErrorCode.Conflict } }),
      );
    expect(failed.catalogRequest.status).toBe(RequestStatus.Pending);
    expect(failed.audit?.reconciled).toBe(false);
    expect(failed.reconcileRequest.status).toBe(RequestStatus.Success);
    expect(failed.refundRequest.error?.code).toBe(RequestErrorCode.Conflict);
  });
  it('clears private results on leaving, and never reuses a previous icon checkpoint in a new editor', () => {
    const progress = consumablesReducer(
      initialState,
      iconProgressed({
        progress: { phase: IconUploadPhase.Confirming, percent: 100, confirmationId: 'intent' },
      }),
    );
    const closed = consumablesReducer(progress, IconActions.reset());
    expect(closed.progress).toBeNull();
    const prior = consumablesReducer(
      closed,
      ReconcileActions.succeeded({
        audit: { balance: 1, ledgerSum: 1, latestBalance: 1, reconciled: true },
      }),
    );
    expect(
      consumablesReducer(prior, ReconcileActions.requested({ userId: 'other' })).audit,
    ).toBeNull();
    expect(consumablesReducer(prior, ReconcileActions.reset()).audit).toBeNull();
  });
});
