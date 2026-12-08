import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { maintenanceFeature } from '../maintenance.feature';

@Injectable()
export class MaintenanceStoreDataFacade {
  readonly snapshot = inject(Store).selectSignal(maintenanceFeature.selectSnapshot);
}
