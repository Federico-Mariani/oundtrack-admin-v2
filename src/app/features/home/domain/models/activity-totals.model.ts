import { completedMatches, type ActivityDay } from './activity-day.model';

export interface ActivityTotals {
  readonly registrations: number;
  readonly matches: number;
  readonly ranked: number;
}

export function summarizeActivity(days: ReadonlyArray<ActivityDay>): ActivityTotals {
  let registrations = 0;
  let matches = 0;
  let ranked = 0;
  for (const day of days) {
    registrations += day.registrations;
    matches += completedMatches(day);
    ranked += day.rankedMatches;
  }
  return { registrations, matches, ranked };
}
