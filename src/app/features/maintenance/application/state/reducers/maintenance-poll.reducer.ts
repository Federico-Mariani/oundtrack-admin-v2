import { on } from '@ngrx/store';
import {
  failedRequest,
  idleRequest,
  pendingRequest,
  succeededRequest,
} from '@shared/state/request/request-state.transitions';
import { newestMaintenanceSnapshot } from '../../../domain/models/maintenance.model';
import { PollMaintenanceActions } from '../actions/maintenance-poll.actions';
import { ReadMaintenanceActions } from '../actions/maintenance-read.actions';
import { UpdateMaintenanceActions } from '../actions/maintenance-update.actions';
import type { MaintenanceState } from '../maintenance.state';

export const maintenancePollOn = [
  on(PollMaintenanceActions.requested, (state: MaintenanceState): MaintenanceState => ({
    ...state,
    pollRequest: pendingRequest(),
  })),
  on(PollMaintenanceActions.succeeded, (state: MaintenanceState, { result }): MaintenanceState => ({
    ...state,
    snapshot: newestMaintenanceSnapshot(state.snapshot, result),
    pollRequest: succeededRequest(),
  })),
  on(PollMaintenanceActions.failed, (state: MaintenanceState, { error }): MaintenanceState => ({
    ...state,
    pollRequest: failedRequest(error),
  })),
  on(
    ReadMaintenanceActions.requested,
    UpdateMaintenanceActions.requested,
    (state: MaintenanceState): MaintenanceState => ({
      ...state,
      pollRequest: idleRequest(),
    }),
  ),
  on(PollMaintenanceActions.reset, (state: MaintenanceState): MaintenanceState => ({
    ...state,
    pollRequest: idleRequest(),
  })),
];
