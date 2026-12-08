export const CatalogPostersRequestOperation = {
  Load: 'Load Options',
  Select: 'Select',
} as const;

export type CatalogPostersRequestOperation =
  (typeof CatalogPostersRequestOperation)[keyof typeof CatalogPostersRequestOperation];
