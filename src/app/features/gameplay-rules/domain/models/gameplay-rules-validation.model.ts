import { HINT_WEIGHT_FIELDS, XP_FIELDS } from './experience-rules.model';
import { GAMEPLAY_RULE_LIMITS, isRuleInteger } from './gameplay-rule-limits.model';
import type { GameplayRules } from './gameplay-rules.model';

export const GameplayRuleIssue = {
  Amount: 'amount',
  Maximum: 'maximum',
  Seconds: 'seconds',
  Ordered: 'ordered',
  Streak: 'streak',
  TierCount: 'tierCount',
} as const;
export type GameplayRuleIssue = (typeof GameplayRuleIssue)[keyof typeof GameplayRuleIssue];

interface GameplayRulesViolation {
  readonly field: string;
  readonly issue: GameplayRuleIssue;
  readonly tierIndex?: number;
}

export function validateGameplayRules(rules: GameplayRules): ReadonlyArray<GameplayRulesViolation> {
  const violations: Array<GameplayRulesViolation> = [];
  const { maxPoints, timeBonusTiers } = rules.roundScoring;
  if (
    maxPoints !== null &&
    (!isRuleInteger(maxPoints, GAMEPLAY_RULE_LIMITS.reward) || maxPoints < 1)
  ) {
    violations.push({ field: 'maxPoints', issue: GameplayRuleIssue.Maximum });
  }
  if (timeBonusTiers.length > GAMEPLAY_RULE_LIMITS.tiers) {
    violations.push({ field: 'tiers', issue: GameplayRuleIssue.TierCount });
  }
  let previous: number | null = null;
  timeBonusTiers.forEach(({ maxElapsedSeconds, bonus }, tierIndex) => {
    if (!isRuleInteger(maxElapsedSeconds, GAMEPLAY_RULE_LIMITS.elapsedSeconds)) {
      violations.push({ field: 'seconds', issue: GameplayRuleIssue.Seconds, tierIndex });
      previous = null;
    } else {
      if (previous !== null && maxElapsedSeconds <= previous) {
        violations.push({ field: 'seconds', issue: GameplayRuleIssue.Ordered, tierIndex });
      }
      previous = maxElapsedSeconds;
    }
    if (!isRuleInteger(bonus, GAMEPLAY_RULE_LIMITS.reward)) {
      violations.push({ field: 'bonus', issue: GameplayRuleIssue.Amount, tierIndex });
    }
  });
  const xp = rules.experience;
  for (const field of XP_FIELDS) {
    if (!isRuleInteger(xp[field], GAMEPLAY_RULE_LIMITS.reward)) {
      violations.push({ field, issue: GameplayRuleIssue.Amount });
    }
  }
  for (const field of HINT_WEIGHT_FIELDS) {
    if (!isRuleInteger(xp.hintWeights[field], GAMEPLAY_RULE_LIMITS.reward)) {
      violations.push({ field: `hint.${field}`, issue: GameplayRuleIssue.Amount });
    }
  }
  if (
    isRuleInteger(xp.streakStep, GAMEPLAY_RULE_LIMITS.reward) &&
    isRuleInteger(xp.streakMax, GAMEPLAY_RULE_LIMITS.reward) &&
    xp.streakMax < xp.streakStep
  ) {
    violations.push({ field: 'streakMax', issue: GameplayRuleIssue.Streak });
  }
  return violations;
}
