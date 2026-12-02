export type ProgramValue =
  string | number | boolean | null | ReadonlyArray<ProgramValue> | ProgramObject;
export interface ProgramObject {
  readonly [key: string]: ProgramValue;
}
export const EffectTrigger = {
  Round: 'round.started',
  Hint: 'hint.unlocked',
  Assignment: 'match.assigned',
} as const;
export const EffectCategory = {
  Attack: 'attack',
  Defense: 'defense',
} as const;
export interface EffectProgram extends ProgramObject {
  readonly category: string;
  readonly priority: number;
  readonly cues: ReadonlyArray<ProgramObject>;
}
export function isProgramObject(value: ProgramValue | undefined): value is ProgramObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
export const SUPPORTED_EFFECT_SCHEMA = 2;
