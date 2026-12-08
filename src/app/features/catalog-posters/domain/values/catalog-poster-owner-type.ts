export const CatalogPosterOwnerType = { Movie: 'movie', TvSeries: 'tv_series' } as const;

export type CatalogPosterOwnerType =
  (typeof CatalogPosterOwnerType)[keyof typeof CatalogPosterOwnerType];
