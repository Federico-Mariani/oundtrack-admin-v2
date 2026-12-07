import {
  GAMEPLAY_RULE_LIMITS,
  isRuleInteger,
} from '../../domain/models/gameplay-rule-limits.model';
import type { GameplayRules } from '../../domain/models/gameplay-rules.model';
import type { GameplayRulesDraft, TierDraft } from './gameplay-rules-draft.form';

export const RuleFieldIssue = {
  Amount: 'amount',
  Maximum: 'maximum',
  Seconds: 'seconds',
  Ordered: 'ordered',
  Streak: 'streak',
  TierCount: 'tierCount',
} as const;
type RuleFieldIssue = (typeof RuleFieldIssue)[keyof typeof RuleFieldIssue];

export interface GameplayRulesAssessment {
  readonly errors: Readonly<Partial<Record<string, RuleFieldIssue>>>;
  readonly rules: GameplayRules | null;
}

function readInteger(input: string, maximum: number): number | null {
  const value = Number(input);
  return /^\d+$/.test(input) && isRuleInteger(value, maximum) ? value : null;
}

export function assessGameplayRules(draft: GameplayRulesDraft): GameplayRulesAssessment {
  const errors: Partial<Record<string, RuleFieldIssue>> = {};
  const reward = (field: string, value: string) => {
    const number = readInteger(value, GAMEPLAY_RULE_LIMITS.reward);
    if (number === null) errors[field] = RuleFieldIssue.Amount;
    return number ?? 0;
  };
  const maxPoints = draft.overrideMaxPoints
    ? readInteger(draft.maxPoints, GAMEPLAY_RULE_LIMITS.reward)
    : null;
  if (draft.overrideMaxPoints && (maxPoints === null || maxPoints < 1)) {
    errors['maxPoints'] = RuleFieldIssue.Maximum;
  }
  let previous: number | null = null;
  if (draft.tiers.length > GAMEPLAY_RULE_LIMITS.tiers) errors['tiers'] = RuleFieldIssue.TierCount;
  const timeBonusTiers = draft.tiers.map((tier: TierDraft) => {
    const path = `tier.${String(tier.id)}`;
    const seconds = readInteger(tier.maxElapsedSeconds, GAMEPLAY_RULE_LIMITS.elapsedSeconds);
    if (seconds === null) errors[path + '.seconds'] = RuleFieldIssue.Seconds;
    else if (previous !== null && seconds <= previous)
      errors[path + '.seconds'] = RuleFieldIssue.Ordered;
    previous = seconds;
    return { maxElapsedSeconds: seconds ?? 0, bonus: reward(path + '.bonus', tier.bonus) };
  });
  const xp = draft.experience;
  const hints = xp.hintWeights;
  const experience = {
    completion: reward('completion', xp.completion),
    accuracy: reward('accuracy', xp.accuracy),
    speed: reward('speed', xp.speed),
    autonomy: reward('autonomy', xp.autonomy),
    streakStep: reward('streakStep', xp.streakStep),
    streakMax: reward('streakMax', xp.streakMax),
    win: reward('win', xp.win),
    draw: reward('draw', xp.draw),
    hintWeights: {
      year: reward('hint.year', hints.year),
      actor: reward('hint.actor', hints.actor),
      quote: reward('hint.quote', hints.quote),
      plot: reward('hint.plot', hints.plot),
      frame: reward('hint.frame', hints.frame),
    },
  };
  if (
    !errors['streakStep'] &&
    !errors['streakMax'] &&
    experience.streakMax < experience.streakStep
  ) {
    errors['streakMax'] = RuleFieldIssue.Streak;
  }
  return {
    errors,
    rules: Object.keys(errors).length
      ? null
      : { roundScoring: { maxPoints, timeBonusTiers }, experience },
  };
}
