import { SupportedLocale } from '@shared/localization/supported-locale';
import { CatalogRarity } from '../domain/models/catalog-rarity.model';
import { CatalogStatus } from '../domain/models/catalog-status.model';
import type { Consumable } from '../domain/models/consumable.model';
import type { EffectDefinition } from '../domain/models/effect-definition.model';
export const definitionFixture = (): EffectDefinition => ({
  effectType: 'audio_distortion',
  category: 'attack',
  schemaVersion: 1,
  protocolVersion: 1,
  minimumMs: 250,
  maximumMs: 1500,
  defaultMs: 1000,
  choiceOnly: false,
  minimumChoices: 0,
  accessiblePresentation: 'visual_filter_indicator',
});
export const consumableFixture = (): Consumable => ({
  id: 'c2013071-19f2-4c33-91cb-0abf65215641',
  code: 'soft_filter',
  effectType: definitionFixture().effectType,
  version: 4,
  schemaVersion: 1,
  coinPrice: 140,
  rarity: CatalogRarity.Rare,
  category: 'attack',
  displayOrder: 3,
  status: CatalogStatus.Active,
  startsAt: Date.UTC(2026, 1, 1, 8, 2, 3, 456),
  endsAt: null,
  iconKey: 'consumables/existing.png',
  effectConfig: {},
  createdAt: 1,
  updatedAt: 2,
  translations: [
    { locale: SupportedLocale.Italian, name: 'Filtro', description: 'Suono filtrato' },
    { locale: SupportedLocale.English, name: 'Filter', description: 'Filtered audio' },
  ],
});
