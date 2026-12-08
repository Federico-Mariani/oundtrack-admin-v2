import type { GameplayRules } from '../../domain/models/gameplay-rules.model';
import {
  GameplayRuleIssue,
  validateGameplayRules,
} from '../../domain/models/gameplay-rules-validation.model';
import type { GameplayRulesDraft } from './gameplay-rules-draft.form';

export { GameplayRuleIssue as RuleFieldIssue };

export interface GameplayRulesAssessment {
  readonly errors: Readonly<Partial<Record<string, GameplayRuleIssue>>>;
  readonly rules: GameplayRules | null;
}

function readInteger(input: string): number {
  return /^\d+$/.test(input) ? Number(input) : Number.NaN;
}

export function assessGameplayRules(draft: GameplayRulesDraft): GameplayRulesAssessment {
  const xp = draft.experience;
  const hints = xp.hintWeights;
  const rules: GameplayRules = {
    roundScoring: {
      maxPoints: draft.overrideMaxPoints ? readInteger(draft.maxPoints) : null,
      timeBonusTiers: draft.tiers.map((tier) => ({
        maxElapsedSeconds: readInteger(tier.maxElapsedSeconds),
        bonus: readInteger(tier.bonus),
      })),
    },
    experience: {
      completion: readInteger(xp.completion),
      accuracy: readInteger(xp.accuracy),
      speed: readInteger(xp.speed),
      autonomy: readInteger(xp.autonomy),
      streakStep: readInteger(xp.streakStep),
      streakMax: readInteger(xp.streakMax),
      win: readInteger(xp.win),
      draw: readInteger(xp.draw),
      hintWeights: {
        year: readInteger(hints.year),
        actor: readInteger(hints.actor),
        quote: readInteger(hints.quote),
        plot: readInteger(hints.plot),
        frame: readInteger(hints.frame),
      },
    },
  };
  const errors: Partial<Record<string, GameplayRuleIssue>> = {};
  const violations = validateGameplayRules(rules);
  for (const { field, issue, tierIndex } of violations) {
    const key =
      tierIndex === undefined ? field : `tier.${String(draft.tiers[tierIndex].id)}.${field}`;
    errors[key] = issue;
  }
  return { errors, rules: violations.length ? null : rules };
}
