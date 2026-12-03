import type { Consumable } from '../../domain/models/consumable.model';
export interface CatalogItemDto extends Omit<Consumable, 'translations' | 'iconUrl'> {
  readonly iconUrl?: string | null;
  readonly translations: ReadonlyArray<{
    readonly locale: string;
    readonly name: string;
    readonly description: string;
  }>;
}
