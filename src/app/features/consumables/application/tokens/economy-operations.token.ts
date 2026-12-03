import { InjectionToken } from '@angular/core';
import type { EconomyOperationsPort } from '../ports/economy-operations.port';
export const ECONOMY_OPERATIONS = new InjectionToken<EconomyOperationsPort>('EconomyOperations');
