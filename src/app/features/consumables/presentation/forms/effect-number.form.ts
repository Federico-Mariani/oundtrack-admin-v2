import type { ProgramSchema } from '../../domain/models/effect-definition.model';
import { parseTimelineNumber } from './effect-timeline.form';

export const EffectUnit = {
  Seconds: 's',
  Percent: '%',
  Plain: '',
} as const;
export type EffectUnit = (typeof EffectUnit)[keyof typeof EffectUnit];

export function effectUnit(key: string, schema: ProgramSchema): EffectUnit {
  if (key.endsWith('Ms') && schema.type === 'integer') return EffectUnit.Seconds;
  if (schema.type === 'number' && (schema.minimum ?? -1) >= 0 && (schema.maximum ?? Infinity) <= 1)
    return EffectUnit.Percent;
  return EffectUnit.Plain;
}

export function displayEffectNumber(value: number, unit: EffectUnit): number {
  if (unit === EffectUnit.Seconds) return value / 1000;
  if (unit === EffectUnit.Percent) return Number((value * 100).toPrecision(15));
  return value;
}

export function parseEffectNumber(text: string, unit: EffectUnit): number | string {
  const numeric = parseTimelineNumber(text);
  if (typeof numeric !== 'number' || unit === EffectUnit.Plain) return numeric;
  const exponent = unit === EffectUnit.Seconds ? 'e3' : 'e-2';
  return Number(text.trim().replace(',', '.') + exponent);
}
