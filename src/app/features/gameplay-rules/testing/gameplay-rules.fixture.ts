import type { PublishedGameplayRules } from '../domain/models/gameplay-rules.model';

export function gameplayRulesFixture(): PublishedGameplayRules {
  return {
    revision: 3,
    updatedAt: '2026-12-07T10:00:00.000Z',
    roundScoring: {
      maxPoints: null,
      timeBonusTiers: [
        { maxElapsedSeconds: 5, bonus: 50 },
        { maxElapsedSeconds: 10, bonus: 25 },
      ],
    },
    experience: {
      completion: 20,
      accuracy: 20,
      speed: 10,
      autonomy: 5,
      streakStep: 2,
      streakMax: 6,
      win: 15,
      draw: 7,
      hintWeights: { year: 1, actor: 2, quote: 2, plot: 3, frame: 3 },
    },
  };
}
