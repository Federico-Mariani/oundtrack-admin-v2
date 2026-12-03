import type { EffectProgram } from '../../domain/models/effect-program.model';
import type { CatalogTranslation } from '../../domain/models/catalog-translation.model';
import type { CatalogRarity } from '../../domain/models/catalog-rarity.model';
import type { CatalogStatus } from '../../domain/models/catalog-status.model';
export interface OfferSettings {
  readonly translations: ReadonlyArray<CatalogTranslation>;
  readonly rarity: CatalogRarity;
  readonly status: CatalogStatus;
  readonly coinPrice: number;
  readonly displayOrder: number;
  readonly startsAt: string | null;
  readonly endsAt: string | null;
  readonly program: EffectProgram;
}
export interface NewOffer extends OfferSettings {
  readonly code: string;
}
export interface OfferRevision extends Partial<OfferSettings> {
  readonly version: number;
}
export const CatalogChange = {
  Create: 'create',
  Edit: 'edit',
  Archive: 'archive',
  Detach: 'detach',
} as const;
export type CatalogChangeCommand =
  | { readonly kind: typeof CatalogChange.Create; readonly offer: NewOffer }
  | {
      readonly kind: typeof CatalogChange.Edit;
      readonly id: string;
      readonly revision: OfferRevision;
    }
  | {
      readonly kind: typeof CatalogChange.Archive | typeof CatalogChange.Detach;
      readonly id: string;
      readonly version: number;
    };
