import { InjectionToken } from '@angular/core';
import type { ConsumablesRepositoryPort } from '../ports/consumables-repository.port';
export const CONSUMABLES_REPOSITORY = new InjectionToken<ConsumablesRepositoryPort>(
  'ConsumablesRepository',
);
