export interface ActivityDay {
  readonly date: string;
  readonly registrations: number;
  readonly rankedMatches: number;
  readonly friendlyMatches: number;
  readonly soloMatches: number;
}

export function completedMatches(day: ActivityDay): number {
  return day.rankedMatches + day.friendlyMatches + day.soloMatches;
}
