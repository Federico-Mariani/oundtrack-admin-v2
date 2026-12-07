import { makeEnvironmentProviders, type EnvironmentProviders } from '@angular/core';
import { provideEffects } from '@ngrx/effects';
import { provideState } from '@ngrx/store';
import { MAINTENANCE_REPOSITORY } from './application/tokens/maintenance-repository.token';
import { maintenanceFeature } from './application/state/maintenance.feature';
import * as effects from './application/state/effects/maintenance.effects';
import { MaintenanceFacade } from './application/state/facades/maintenance.facade';
import { MaintenanceStoreActionsFacade } from './application/state/facades/maintenance-store-actions.facade';
import { MaintenanceStoreDataFacade } from './application/state/facades/maintenance-store-data.facade';
import { MaintenanceStoreRequestsFacade } from './application/state/facades/maintenance-store-requests.facade';
import { HttpMaintenanceRepository } from './infrastructure/repositories/http-maintenance.repository';

export function provideMaintenance(): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: MAINTENANCE_REPOSITORY, useClass: HttpMaintenanceRepository },
    MaintenanceFacade,
    MaintenanceStoreActionsFacade,
    MaintenanceStoreDataFacade,
    MaintenanceStoreRequestsFacade,
    provideState(maintenanceFeature),
    provideEffects(effects),
  ]);
}
