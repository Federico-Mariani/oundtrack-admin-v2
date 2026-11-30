import type { CatalogTranslation } from './catalog-translation.model';
import type { CatalogStatus } from './catalog-status.model';
import type { CatalogRarity } from './catalog-rarity.model';
export interface Consumable {
  readonly id: string;
  readonly code: string;
  readonly effectType: string;
  readonly category: string;
  readonly status: CatalogStatus;
  readonly rarity: CatalogRarity;
  readonly version: number;
  readonly schemaVersion: number;
  readonly displayOrder: number;
  readonly coinPrice: number;
  readonly effectConfig: { readonly durationMs?: number };
  readonly startsAt: number | null;
  readonly endsAt: number | null;
  readonly iconKey: string | null;
  readonly createdAt: number;
  readonly updatedAt: number;
  readonly translations: ReadonlyArray<CatalogTranslation>;
}
