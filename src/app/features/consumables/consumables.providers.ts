import { makeEnvironmentProviders, type EnvironmentProviders } from '@angular/core';
import { provideState } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { consumablesFeature } from './application/state/consumables.feature';
import { CONSUMABLES_REPOSITORY } from './application/tokens/consumables-repository.token';
import { HttpConsumablesRepository } from './infrastructure/repositories/http-consumables.repository';
import { CONSUMABLE_ICONS } from './application/tokens/consumable-icons.token';
import { HttpConsumableIconsRepository } from './infrastructure/repositories/http-consumable-icons.repository';
import { ECONOMY_OPERATIONS } from './application/tokens/economy-operations.token';
import { HttpEconomyOperationsRepository } from './infrastructure/repositories/http-economy-operations.repository';
import * as catalogEffects from './application/state/effects/catalog.effects';
import * as catalogChangeEffects from './application/state/effects/catalog-change.effects';
import * as iconEffects from './application/state/effects/icon.effects';
import * as economyEffects from './application/state/effects/economy.effects';
export function provideConsumables(): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: CONSUMABLES_REPOSITORY, useClass: HttpConsumablesRepository },
    { provide: CONSUMABLE_ICONS, useClass: HttpConsumableIconsRepository },
    { provide: ECONOMY_OPERATIONS, useClass: HttpEconomyOperationsRepository },
    provideState(consumablesFeature),
    provideEffects(catalogEffects, catalogChangeEffects, iconEffects, economyEffects),
  ]);
}
