import { InjectionToken } from '@angular/core';
import type { MaintenanceRepositoryPort } from '../ports/maintenance-repository.port';

export const MAINTENANCE_REPOSITORY = new InjectionToken<MaintenanceRepositoryPort>(
  'MAINTENANCE_REPOSITORY',
);
