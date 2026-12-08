export const GAMEPLAY_RULE_LIMITS = {
  reward: 10_000,
  elapsedSeconds: 3_600,
  tiers: 12,
} as const;

export function isRuleInteger(value: unknown, max: number): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 && value <= max;
}
