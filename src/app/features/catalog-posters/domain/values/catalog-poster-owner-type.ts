export const CatalogPosterOwnerType = { Movie: 'movies', TvSeries: 'tv-series' } as const;

export type CatalogPosterOwnerType =
  (typeof CatalogPosterOwnerType)[keyof typeof CatalogPosterOwnerType];
