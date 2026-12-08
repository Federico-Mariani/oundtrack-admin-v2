import { RequestErrorCode } from '@shared/state/request/request-error';
import { RequestStatus } from '@shared/state/request/request-status';
import { MaintenancePhase, type MaintenanceSnapshot } from '../../domain/models/maintenance.model';
import {
  PollMaintenanceActions,
  ReadMaintenanceActions,
  UpdateMaintenanceActions,
} from './actions/maintenance.actions';
import { maintenanceFeature } from './maintenance.feature';

const opened: MaintenanceSnapshot = {
  phase: MaintenancePhase.Open,
  revision: 0,
  updatedAt: null,
  activeGames: 0,
  activeMatches: 0,
};
const draining: MaintenanceSnapshot = {
  ...opened,
  phase: MaintenancePhase.Draining,
  revision: 1,
  activeGames: 2,
};

describe('Maintenance polling state', () => {
  const reduce = maintenanceFeature.reducer;

  it('does not overwrite a reopened app with a late observation', () => {
    const initial = reduce(undefined, ReadMaintenanceActions.succeeded({ result: draining }));
    const reopened = reduce(
      initial,
      UpdateMaintenanceActions.succeeded({ result: { ...opened, revision: 3 } }),
    );
    expect(
      reduce(reopened, PollMaintenanceActions.succeeded({ result: draining })).snapshot,
    ).toEqual({ ...opened, revision: 3 });
  });

  it('does not regress a closed request with a late drain reading of the same revision', () => {
    const closed = { ...draining, phase: MaintenancePhase.Closed, activeGames: 0 };
    const state = reduce(undefined, ReadMaintenanceActions.succeeded({ result: closed }));
    expect(reduce(state, PollMaintenanceActions.succeeded({ result: draining })).snapshot).toEqual(
      closed,
    );
  });

  it('clears a cancelled observation when a write begins and reconciles ambiguous results', () => {
    const initial = reduce(undefined, ReadMaintenanceActions.succeeded({ result: opened }));
    const polling = reduce(initial, PollMaintenanceActions.requested());
    const writing = reduce(
      polling,
      UpdateMaintenanceActions.requested({ command: { active: true, expectedRevision: 0 } }),
    );
    expect(polling.pollRequest.status).toBe(RequestStatus.Pending);
    expect(writing.pollRequest.status).toBe(RequestStatus.Idle);
    const failed = reduce(
      writing,
      UpdateMaintenanceActions.failed({ error: { code: RequestErrorCode.Network } }),
    );
    const observed = reduce(failed, PollMaintenanceActions.succeeded({ result: draining }));
    expect(observed.snapshot).toEqual(draining);
    expect(observed.updateRequest.status).toBe(RequestStatus.Error);
  });

  it('keeps the previous status if observation fails without conflating it with a write', () => {
    const state = reduce(undefined, ReadMaintenanceActions.succeeded({ result: draining }));
    const failed = reduce(
      state,
      PollMaintenanceActions.failed({ error: { code: RequestErrorCode.Network } }),
    );
    expect(failed.snapshot).toEqual(draining);
    expect(failed.pollRequest.status).toBe(RequestStatus.Error);
    expect(failed.updateRequest.status).toBe(RequestStatus.Idle);
  });
});
