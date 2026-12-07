import {
  createEmptyRequestActions,
  createRequestActions,
} from '@shared/state/ngrx/create-request-actions';
import type { RequestError } from '@shared/state/request/request-error';
import type { MaintenanceSnapshot } from '../../../domain/models/maintenance.model';
import type { UpdateMaintenanceCommand } from '../../commands/update-maintenance.command';
import { MAINTENANCE_STATE_DEFINITION } from '../maintenance-state-definition';
import { MaintenanceOperation } from '../maintenance-request-operation';

interface Success {
  readonly result: MaintenanceSnapshot;
}
interface Failure {
  readonly error: RequestError;
}

export const ReadMaintenanceActions = createEmptyRequestActions<Success, Failure>(
  MAINTENANCE_STATE_DEFINITION.source,
  MaintenanceOperation.Read,
);
export const PollMaintenanceActions = createEmptyRequestActions<Success, Failure>(
  MAINTENANCE_STATE_DEFINITION.source,
  MaintenanceOperation.Poll,
);
export const UpdateMaintenanceActions = createRequestActions<
  { readonly command: UpdateMaintenanceCommand },
  Success,
  Failure
>(MAINTENANCE_STATE_DEFINITION.source, MaintenanceOperation.Update);
