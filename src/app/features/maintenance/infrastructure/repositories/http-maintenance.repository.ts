import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, type Observable } from 'rxjs';
import { environment } from '@environments/environment';
import { mapHttpFailure } from '@app/core/http/map-http-failure';
import type { UpdateMaintenanceCommand } from '../../application/commands/update-maintenance.command';
import type { MaintenanceRepositoryPort } from '../../application/ports/maintenance-repository.port';
import type { MaintenanceSnapshot } from '../../domain/models/maintenance.model';
import { unwrapMaintenance } from '../mappers/maintenance-response.mapper';

@Injectable()
export class HttpMaintenanceRepository implements MaintenanceRepositoryPort {
  private readonly http = inject(HttpClient);
  private readonly url = environment.apiUrl + '/admin/maintenance';
  private readonly options = { timeout: 10_000 };

  read(): Observable<MaintenanceSnapshot> {
    return this.http
      .get<unknown>(this.url, this.options)
      .pipe(map(unwrapMaintenance), mapHttpFailure());
  }

  update(command: UpdateMaintenanceCommand): Observable<MaintenanceSnapshot> {
    return this.http
      .put<unknown>(this.url, command, this.options)
      .pipe(map(unwrapMaintenance), mapHttpFailure());
  }
}
