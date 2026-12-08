import {
  XP_FIELDS,
  HINT_WEIGHT_FIELDS,
  type ExperienceRules,
} from '../../domain/models/experience-rules.model';
import { isRuleInteger } from '../../domain/models/gameplay-rule-limits.model';
import { validateGameplayRules } from '../../domain/models/gameplay-rules-validation.model';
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
  const rules = { roundScoring, experience };
  if (validateGameplayRules(rules).length) throw new Error('Invalid gameplay rules policy');
  return { revision, updatedAt, ...rules };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isRoundScoring(value: unknown): value is RoundScoring {
  if (!isRecord(value)) return false;
  const max = value['maxPoints'];
  const tiers = value['timeBonusTiers'];
  return (max === null || typeof max === 'number') && Array.isArray(tiers) && tiers.every(isTier);
}

function isTier(value: unknown): value is TimeBonusTier {
  return (
    isRecord(value) &&
    typeof value['maxElapsedSeconds'] === 'number' &&
    typeof value['bonus'] === 'number'
  );
}

function isExperience(value: unknown): value is ExperienceRules {
  if (!isRecord(value)) return false;
  const hints = value['hintWeights'];
  return (
    isRecord(hints) &&
    XP_FIELDS.every((key) => typeof value[key] === 'number') &&
    HINT_WEIGHT_FIELDS.every((key) => typeof hints[key] === 'number')
  );
}
