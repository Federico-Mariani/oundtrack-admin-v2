import type { ActivityDay } from './activity-day.model';
import type { ActivityPeriod } from './activity-period.model';

export interface Analytics {
  readonly days: ActivityPeriod;
  readonly capturedAt: string;
  readonly buckets: ReadonlyArray<ActivityDay>;
}
