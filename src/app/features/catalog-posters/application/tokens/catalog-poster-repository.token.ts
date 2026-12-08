import { InjectionToken } from '@angular/core';
import type { CatalogPosterRepositoryPort } from '../ports/catalog-poster-repository.port';

export const CATALOG_POSTER_REPOSITORY = new InjectionToken<CatalogPosterRepositoryPort>(
  'CATALOG_POSTER_REPOSITORY',
);
