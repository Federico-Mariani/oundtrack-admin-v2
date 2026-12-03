import { SupportedLocale } from '@shared/localization/supported-locale';
import { CatalogRarity } from '../domain/models/catalog-rarity.model';
import { CatalogStatus } from '../domain/models/catalog-status.model';
import type { Consumable } from '../domain/models/consumable.model';
import type { EffectDefinition } from '../domain/models/effect-definition.model';
import schema from './effect-program-schema.fixture.json';
import type { EffectProgram } from '../domain/models/effect-program.model';

const variants = [
  ...schema.$defs.node.oneOf.flatMap((form, index) =>
    form.properties.op?.const
      ? [
          {
            id: form.properties.op.const,
            triggers: ['round.started', 'hint.unlocked'],
            schemaPath: '#/$defs/node/oneOf/' + String(index),
          },
        ]
      : [],
  ),
  ...schema.$defs.rule.oneOf.map((rule, index) => ({
    id: rule.properties.op.const,
    triggers: ['match.assigned'],
    schemaPath: '#/$defs/rule/oneOf/' + String(index),
  })),
];
export const definitionFixture = (): EffectDefinition => ({
  schemaVersion: 2,
  protocolVersion: 2,
  operations: [...new Set(variants.map(({ id }) => id))].map((id) => ({
    id,
    variants: variants.filter((variant) => variant.id === id),
  })),
  schema: schema as unknown as EffectDefinition['schema'],
});
export const programFixture = (): EffectProgram => ({
  category: 'attack',
  priority: 2,
  cues: [
    {
      trigger: 'round.started',
      timeline: { op: 'audio.lowPass', durationMs: 1000, params: { value: 700 } },
    },
  ],
});
export const consumableFixture = (): Consumable => ({
  id: 'c2013071-19f2-4c33-91cb-0abf65215641',
  code: 'soft_filter',
  version: 4,
  schemaVersion: 2,
  coinPrice: 140,
  rarity: CatalogRarity.Rare,
  category: 'attack',
  displayOrder: 3,
  status: CatalogStatus.Active,
  startsAt: Date.UTC(2026, 1, 1, 8, 2, 3, 456),
  endsAt: null,
  iconKey: 'consumables/existing.png',
  iconUrl: null,
  program: programFixture(),
  createdAt: 1,
  updatedAt: 2,
  translations: [
    { locale: SupportedLocale.Italian, name: 'Filtro', description: 'Suono filtrato' },
    { locale: SupportedLocale.English, name: 'Filter', description: 'Filtered audio' },
  ],
});
