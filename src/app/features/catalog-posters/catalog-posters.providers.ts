import { makeEnvironmentProviders, type EnvironmentProviders } from '@angular/core';
import { provideEffects } from '@ngrx/effects';
import { provideState } from '@ngrx/store';
import { catalogPostersFeature } from './application/state/catalog-posters.feature';
import * as effects from './application/state/effects/catalog-posters.effects';
import { CATALOG_POSTER_REPOSITORY } from './application/tokens/catalog-poster-repository.token';
import { HttpCatalogPosterRepository } from './infrastructure/repositories/http-catalog-poster.repository';

export const provideCatalogPosters = (): EnvironmentProviders =>
  makeEnvironmentProviders([
    provideState(catalogPostersFeature),
    provideEffects(effects),
    { provide: CATALOG_POSTER_REPOSITORY, useClass: HttpCatalogPosterRepository },
  ]);
