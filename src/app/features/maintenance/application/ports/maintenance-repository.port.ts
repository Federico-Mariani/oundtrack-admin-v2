import type { Observable } from 'rxjs';
import type { MaintenanceSnapshot } from '../../domain/models/maintenance.model';
import type { UpdateMaintenanceCommand } from '../commands/update-maintenance.command';

export interface MaintenanceRepositoryPort {
  read(): Observable<MaintenanceSnapshot>;
  update(command: UpdateMaintenanceCommand): Observable<MaintenanceSnapshot>;
}
