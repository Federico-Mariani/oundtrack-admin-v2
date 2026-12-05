import { InjectionToken } from '@angular/core';
import type { OverviewRepositoryPort } from '../ports/overview-repository.port';

export const OVERVIEW_REPOSITORY = new InjectionToken<OverviewRepositoryPort>('OverviewRepository');
