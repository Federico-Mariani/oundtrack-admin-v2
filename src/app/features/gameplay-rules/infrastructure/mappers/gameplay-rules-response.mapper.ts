import {
  XP_FIELDS,
  HINT_WEIGHT_FIELDS,
  type ExperienceRules,
} from '../../domain/models/experience-rules.model';
import {
  GAMEPLAY_RULE_LIMITS,
  isRuleInteger,
} from '../../domain/models/gameplay-rule-limits.model';
import type { PublishedGameplayRules } from '../../domain/models/gameplay-rules.model';
import type { RoundScoring, TimeBonusTier } from '../../domain/models/round-scoring.model';

export function unwrapGameplayRules(response: unknown): PublishedGameplayRules {
  const snapshot = isRecord(response) ? response['data'] : null;
  if (!isRecord(snapshot)) throw new Error('Invalid gameplay rules envelope');
  const revision = snapshot['revision'];
  const updatedAt = snapshot['updatedAt'];
  const roundScoring = snapshot['roundScoring'];
  const experience = snapshot['experience'];
  if (
    !isRuleInteger(revision, Number.MAX_SAFE_INTEGER) ||
    !(
      updatedAt === null ||
      (typeof updatedAt === 'string' && Number.isFinite(Date.parse(updatedAt)))
    ) ||
    !isRoundScoring(roundScoring) ||
    !isExperience(experience)
  ) {
    throw new Error('Invalid gameplay rules response');
  }
  return { revision, updatedAt, roundScoring, experience };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isRoundScoring(value: unknown): value is RoundScoring {
  if (!isRecord(value)) return false;
  const max = value['maxPoints'];
  const tiers = value['timeBonusTiers'];
  if (
    !(max === null || (isRuleInteger(max, GAMEPLAY_RULE_LIMITS.reward) && max > 0)) ||
    !Array.isArray(tiers) ||
    tiers.length > GAMEPLAY_RULE_LIMITS.tiers ||
    !tiers.every(isTier)
  )
    return false;
  return tiers.every(
    (tier, i) => i === 0 || tier.maxElapsedSeconds > tiers[i - 1].maxElapsedSeconds,
  );
}

function isTier(value: unknown): value is TimeBonusTier {
  return (
    isRecord(value) &&
    isRuleInteger(value['maxElapsedSeconds'], GAMEPLAY_RULE_LIMITS.elapsedSeconds) &&
    isRuleInteger(value['bonus'], GAMEPLAY_RULE_LIMITS.reward)
  );
}

function isExperience(value: unknown): value is ExperienceRules {
  if (!isRecord(value)) return false;
  const hints = value['hintWeights'];
  const step = value['streakStep'];
  const max = value['streakMax'];
  return (
    isRecord(hints) &&
    XP_FIELDS.every((key) => isRuleInteger(value[key], GAMEPLAY_RULE_LIMITS.reward)) &&
    HINT_WEIGHT_FIELDS.every((key) => isRuleInteger(hints[key], GAMEPLAY_RULE_LIMITS.reward)) &&
    typeof step === 'number' &&
    typeof max === 'number' &&
    step <= max
  );
}
