import type { Observable } from 'rxjs';
import type { Consumable } from '../../domain/models/consumable.model';
import type { EffectDefinition } from '../../domain/models/effect-definition.model';
import type { CatalogChangeCommand } from '../commands/catalog-change.command';
export interface ConsumablesRepositoryPort {
  list(): Observable<ReadonlyArray<Consumable>>;
  definitions(): Observable<ReadonlyArray<EffectDefinition>>;
  detail(id: string): Observable<Consumable>;
  change(command: CatalogChangeCommand): Observable<Consumable | null>;
}
