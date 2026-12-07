import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import type { UpdateMaintenanceCommand } from '../../commands/update-maintenance.command';
import {
  UpdateMaintenanceActions,
  ReadMaintenanceActions,
  PollMaintenanceActions,
} from '../actions/maintenance.actions';
import { MaintenanceStoreRequestsFacade } from './maintenance-store-requests.facade';

@Injectable()
export class MaintenanceStoreActionsFacade {
  private readonly store = inject(Store);
  private readonly requests = inject(MaintenanceStoreRequestsFacade);

  read(): void {
    if (!this.isBusy()) this.store.dispatch(ReadMaintenanceActions.requested());
  }

  poll(): void {
    if (!this.isBusy() && !this.requests.poll.isLoading()) {
      this.store.dispatch(PollMaintenanceActions.requested());
    }
  }

  update(command: UpdateMaintenanceCommand): void {
    if (!this.isBusy()) this.store.dispatch(UpdateMaintenanceActions.requested({ command }));
  }

  private isBusy(): boolean {
    return this.requests.read.isLoading() || this.requests.update.isLoading();
  }
}
