import { createRequestActions } from '@shared/state/ngrx/create-request-actions';
import type { RequestError } from '@shared/state/request/request-error';
import type { MaintenanceSnapshot } from '../../../domain/models/maintenance.model';
import type { UpdateMaintenanceCommand } from '../../commands/update-maintenance.command';
import { MAINTENANCE_STATE_DEFINITION } from '../maintenance-state-definition';
import { MaintenanceOperation } from '../maintenance-request-operation';

export const UpdateMaintenanceActions = createRequestActions<
  { readonly command: UpdateMaintenanceCommand },
  { readonly result: MaintenanceSnapshot },
  { readonly error: RequestError }
>(
  MAINTENANCE_STATE_DEFINITION.source,
  MaintenanceOperation.Update,
);
