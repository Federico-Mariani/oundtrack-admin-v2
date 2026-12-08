import {
  type GameplayRulesDraft,
  type TierDraft,
} from './gameplay-rules-draft.form';
import { HINT_WEIGHT_FIELDS, XP_FIELDS } from '../../domain/models/experience-rules.model';

function sameTiers(left: ReadonlyArray<TierDraft>, right: ReadonlyArray<TierDraft>): boolean {
  return (
    left.length === right.length &&
    left.every(
      ({ maxElapsedSeconds, bonus }, i) =>
        maxElapsedSeconds === right[i].maxElapsedSeconds && bonus === right[i].bonus,
    )
  );
}

export function rebaseGameplayRulesDraft(
  original: GameplayRulesDraft,
  local: GameplayRulesDraft,
  latest: GameplayRulesDraft,
): { readonly draft: GameplayRulesDraft; readonly overlapCount: number } {
  let overlapCount = 0;
  const merge = <T>(base: T, draft: T, current: T, same: (a: T, b: T) => boolean): T => {
    if (same(base, draft)) return current;
    if (!same(base, current) && !same(draft, current)) overlapCount++;
    return draft;
  };
  const max = (draft: GameplayRulesDraft) => (draft.overrideMaxPoints ? draft.maxPoints : null);
  const maxPoints = merge(max(original), max(local), max(latest), Object.is);
  const tiers = merge(original.tiers, local.tiers, latest.tiers, sameTiers);
  const experience = { ...latest.experience, hintWeights: { ...latest.experience.hintWeights } };
  for (const key of XP_FIELDS) {
    experience[key] = merge(
      original.experience[key],
      local.experience[key],
      latest.experience[key],
      Object.is,
    );
  }
  for (const key of HINT_WEIGHT_FIELDS) {
    experience.hintWeights[key] = merge(
      original.experience.hintWeights[key],
      local.experience.hintWeights[key],
      latest.experience.hintWeights[key],
      Object.is,
    );
  }
  return {
    overlapCount,
    draft: {
      overrideMaxPoints: maxPoints !== null,
      maxPoints: maxPoints ?? '',
      tiers: [...tiers],
      experience,
    },
  };
}
