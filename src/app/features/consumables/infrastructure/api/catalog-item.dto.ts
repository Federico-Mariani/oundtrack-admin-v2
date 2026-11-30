import type { Consumable } from '../../domain/models/consumable.model';
export interface CatalogItemDto extends Omit<Consumable, 'translations'> {
  readonly translations: ReadonlyArray<{
    readonly locale: string;
    readonly name: string;
    readonly description: string;
  }>;
}
