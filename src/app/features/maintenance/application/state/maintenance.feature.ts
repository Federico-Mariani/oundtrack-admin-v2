import { createFeature, createReducer, on } from '@ngrx/store';
import type { RequestError } from '@shared/state/request/request-error';
import type { RequestState } from '@shared/state/request/request-state';
import {
  idleRequest,
  pendingRequest,
  succeededRequest,
  failedRequest,
} from '@shared/state/request/request-state.transitions';
import {
  newestMaintenanceSnapshot,
  type MaintenanceSnapshot,
} from '../../domain/models/maintenance.model';
import {
  UpdateMaintenanceActions,
  ReadMaintenanceActions,
  PollMaintenanceActions,
} from './actions/maintenance.actions';
import { MAINTENANCE_STATE_DEFINITION } from './maintenance-state-definition';

interface MaintenanceState {
  readonly snapshot: MaintenanceSnapshot | null;
  readonly readRequest: RequestState<RequestError>;
  readonly pollRequest: RequestState<RequestError>;
  readonly updateRequest: RequestState<RequestError>;
}

const initial: MaintenanceState = {
  snapshot: null,
  readRequest: idleRequest(),
  pollRequest: idleRequest(),
  updateRequest: idleRequest(),
};

export const maintenanceFeature = createFeature({
  name: MAINTENANCE_STATE_DEFINITION.key,
  reducer: createReducer(
    initial,
    on(ReadMaintenanceActions.requested, (state) => ({
      ...state,
      readRequest: pendingRequest(),
      pollRequest: idleRequest(),
    })),
    on(ReadMaintenanceActions.succeeded, (state, { result }) => ({
      ...state,
      snapshot: newestMaintenanceSnapshot(state.snapshot, result),
      readRequest: succeededRequest(),
      updateRequest: idleRequest(),
    })),
    on(ReadMaintenanceActions.failed, (state, { error }) => ({
      ...state,
      readRequest: failedRequest(error),
    })),
    on(PollMaintenanceActions.requested, (state) => ({
      ...state,
      pollRequest: pendingRequest(),
    })),
    on(PollMaintenanceActions.succeeded, (state, { result }) => ({
      ...state,
      snapshot: newestMaintenanceSnapshot(state.snapshot, result),
      pollRequest: succeededRequest(),
    })),
    on(PollMaintenanceActions.failed, (state, { error }) => ({
      ...state,
      pollRequest: failedRequest(error),
    })),
    on(UpdateMaintenanceActions.requested, (state) => ({
      ...state,
      updateRequest: pendingRequest(),
      pollRequest: idleRequest(),
    })),
    on(UpdateMaintenanceActions.succeeded, (state, { result }) => ({
      ...state,
      snapshot: newestMaintenanceSnapshot(state.snapshot, result),
      updateRequest: succeededRequest(),
    })),
    on(UpdateMaintenanceActions.failed, (state, { error }) => ({
      ...state,
      updateRequest: failedRequest(error),
    })),
  ),
});
