import { makeEnvironmentProviders, type EnvironmentProviders } from '@angular/core';
import { provideEffects } from '@ngrx/effects';
import { provideState } from '@ngrx/store';
import { OVERVIEW_REPOSITORY } from './application/tokens/overview-repository.token';
import { overviewFeature } from './application/state/overview.feature';
import * as overview from './application/state/effects/overview.effects';
import { OverviewFacade } from './application/state/facades/overview.facade';
import { OverviewStoreActionsFacade } from './application/state/facades/overview-store-actions.facade';
import { OverviewStoreDataFacade } from './application/state/facades/overview-store-data.facade';
import { OverviewStoreRequestsFacade } from './application/state/facades/overview-store-requests.facade';
import { HttpOverviewRepository } from './infrastructure/repositories/http-overview.repository';

export function provideHomeOverview(): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: OVERVIEW_REPOSITORY, useClass: HttpOverviewRepository },
    OverviewFacade,
    OverviewStoreActionsFacade,
    OverviewStoreDataFacade,
    OverviewStoreRequestsFacade,
    provideState(overviewFeature),
    provideEffects(overview),
  ]);
}
