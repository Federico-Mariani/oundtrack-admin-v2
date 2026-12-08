import { on } from '@ngrx/store';
import {
  failedRequest,
  idleRequest,
  pendingRequest,
  succeededRequest,
} from '@shared/state/request/request-state.transitions';
import { newestMaintenanceSnapshot } from '../../../domain/models/maintenance.model';
import { ReadMaintenanceActions } from '../actions/maintenance-read.actions';
import type { MaintenanceState } from '../maintenance.state';

export const maintenanceReadOn = [
  on(ReadMaintenanceActions.requested, (state: MaintenanceState): MaintenanceState => ({
    ...state,
    readRequest: pendingRequest(),
  })),
  on(ReadMaintenanceActions.succeeded, (state: MaintenanceState, { result }): MaintenanceState => ({
    ...state,
    snapshot: newestMaintenanceSnapshot(state.snapshot, result),
    readRequest: succeededRequest(),
    updateRequest: idleRequest(),
  })),
  on(ReadMaintenanceActions.failed, (state: MaintenanceState, { error }): MaintenanceState => ({
    ...state,
    readRequest: failedRequest(error),
  })),
  on(ReadMaintenanceActions.reset, (state: MaintenanceState): MaintenanceState => ({
    ...state,
    readRequest: idleRequest(),
  })),
];
