import { createReducer } from '@ngrx/store';
import { initialMaintenanceState } from './maintenance.state';
import { maintenanceReadOn } from './reducers/maintenance-read.reducer';
import { maintenancePollOn } from './reducers/maintenance-poll.reducer';
import { maintenanceUpdateOn } from './reducers/maintenance-update.reducer';

export const maintenanceReducer = createReducer(
  initialMaintenanceState,
  ...maintenanceReadOn,
  ...maintenancePollOn,
  ...maintenanceUpdateOn,
);
