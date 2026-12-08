import type { RoundScoring } from './round-scoring.model';
import type { ExperienceRules } from './experience-rules.model';

export interface GameplayRules {
  readonly roundScoring: RoundScoring;
  readonly experience: ExperienceRules;
}

export interface PublishedGameplayRules extends GameplayRules {
  readonly revision: number;
  readonly updatedAt: string | null;
}
