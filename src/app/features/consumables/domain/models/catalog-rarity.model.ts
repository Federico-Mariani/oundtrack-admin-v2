export const CatalogRarity = { Common: 'common', Rare: 'rare', Epic: 'epic' } as const;
export type CatalogRarity = (typeof CatalogRarity)[keyof typeof CatalogRarity];
