import { createFeature } from '@ngrx/store';
import { MAINTENANCE_STATE_DEFINITION } from './maintenance-state-definition';
import { maintenanceReducer } from './maintenance.reducer';

export const maintenanceFeature = createFeature({
  name: MAINTENANCE_STATE_DEFINITION.key,
  reducer: maintenanceReducer,
});
