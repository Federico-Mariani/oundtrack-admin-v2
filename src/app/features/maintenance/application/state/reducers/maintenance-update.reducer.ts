import { on } from '@ngrx/store';
import {
  failedRequest,
  idleRequest,
  pendingRequest,
  succeededRequest,
} from '@shared/state/request/request-state.transitions';
import { newestMaintenanceSnapshot } from '../../../domain/models/maintenance.model';
import { UpdateMaintenanceActions } from '../actions/maintenance-update.actions';
import type { MaintenanceState } from '../maintenance.state';

export const maintenanceUpdateOn = [
  on(UpdateMaintenanceActions.requested, (state: MaintenanceState): MaintenanceState => ({
    ...state,
    updateRequest: pendingRequest(),
  })),
  on(
    UpdateMaintenanceActions.succeeded,
    (state: MaintenanceState, { result }): MaintenanceState => ({
      ...state,
      snapshot: newestMaintenanceSnapshot(state.snapshot, result),
      updateRequest: succeededRequest(),
    }),
  ),
  on(UpdateMaintenanceActions.failed, (state: MaintenanceState, { error }): MaintenanceState => ({
    ...state,
    updateRequest: failedRequest(error),
  })),
  on(UpdateMaintenanceActions.reset, (state: MaintenanceState): MaintenanceState => ({
    ...state,
    updateRequest: idleRequest(),
  })),
];
