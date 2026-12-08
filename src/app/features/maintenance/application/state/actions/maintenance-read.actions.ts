import { createEmptyRequestActions } from '@shared/state/ngrx/create-request-actions';
import type { RequestError } from '@shared/state/request/request-error';
import type { MaintenanceSnapshot } from '../../../domain/models/maintenance.model';
import { MAINTENANCE_STATE_DEFINITION } from '../maintenance-state-definition';
import { MaintenanceOperation } from '../maintenance-request-operation';

export const ReadMaintenanceActions = createEmptyRequestActions<
  { readonly result: MaintenanceSnapshot },
  { readonly error: RequestError }
>(
  MAINTENANCE_STATE_DEFINITION.source,
  MaintenanceOperation.Read,
);
