import type { RequestError } from '@shared/state/request/request-error';
import type { RequestState } from '@shared/state/request/request-state';
import { idleRequest } from '@shared/state/request/request-state.transitions';
import type { MaintenanceSnapshot } from '../../domain/models/maintenance.model';

export interface MaintenanceState {
  readonly snapshot: MaintenanceSnapshot | null;
  readonly readRequest: RequestState<RequestError>;
  readonly pollRequest: RequestState<RequestError>;
  readonly updateRequest: RequestState<RequestError>;
}

export const initialMaintenanceState: MaintenanceState = {
  snapshot: null,
  readRequest: idleRequest(),
  pollRequest: idleRequest(),
  updateRequest: idleRequest(),
};
