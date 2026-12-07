import type { PublishedGameplayRules } from '../../domain/models/gameplay-rules.model';

export interface TierDraft {
  readonly id: number;
  readonly maxElapsedSeconds: string;
  readonly bonus: string;
}

export interface GameplayRulesDraft {
  readonly overrideMaxPoints: boolean;
  readonly maxPoints: string;
  readonly tiers: Array<TierDraft>;
  readonly experience: {
    completion: string;
    accuracy: string;
    speed: string;
    autonomy: string;
    streakStep: string;
    streakMax: string;
    win: string;
    draw: string;
    hintWeights: { year: string; actor: string; quote: string; plot: string; frame: string };
  };
}

export function createGameplayRulesDraft(snapshot?: PublishedGameplayRules): GameplayRulesDraft {
  const maxPoints = snapshot?.roundScoring.maxPoints;
  const xp = snapshot?.experience;
  return {
    overrideMaxPoints: typeof maxPoints === 'number',
    maxPoints: String(maxPoints ?? ''),
    tiers:
      snapshot?.roundScoring.timeBonusTiers.map((tier, id) => ({
        id,
        maxElapsedSeconds: String(tier.maxElapsedSeconds),
        bonus: String(tier.bonus),
      })) ?? [],
    experience: {
      completion: String(xp?.completion ?? ''),
      accuracy: String(xp?.accuracy ?? ''),
      speed: String(xp?.speed ?? ''),
      autonomy: String(xp?.autonomy ?? ''),
      streakStep: String(xp?.streakStep ?? ''),
      streakMax: String(xp?.streakMax ?? ''),
      win: String(xp?.win ?? ''),
      draw: String(xp?.draw ?? ''),
      hintWeights: {
        year: String(xp?.hintWeights.year ?? ''),
        actor: String(xp?.hintWeights.actor ?? ''),
        quote: String(xp?.hintWeights.quote ?? ''),
        plot: String(xp?.hintWeights.plot ?? ''),
        frame: String(xp?.hintWeights.frame ?? ''),
      },
    },
  };
}

export function sameGameplayRulesDraft(
  left: GameplayRulesDraft,
  right: GameplayRulesDraft,
): boolean {
  const editable = (draft: GameplayRulesDraft) => ({
    ...draft,
    maxPoints: draft.overrideMaxPoints ? draft.maxPoints : '',
    tiers: draft.tiers.map(({ maxElapsedSeconds, bonus }) => ({ maxElapsedSeconds, bonus })),
  });
  return JSON.stringify(editable(left)) === JSON.stringify(editable(right));
}
