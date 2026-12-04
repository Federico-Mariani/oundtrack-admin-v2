import { createRequestActions } from '@shared/state/ngrx/create-request-actions';
import type { RequestError } from '@shared/state/request/request-error';
import type { ActivityPeriod } from '../../../domain/models/activity-period.model';
import type { Analytics } from '../../../domain/models/analytics.model';
import { OVERVIEW_STATE_DEFINITION } from '../overview-state-definition';
import { OverviewRequestOperation } from '../overview-request-operation';

export const AnalyticsActions = createRequestActions<
  { readonly days: ActivityPeriod },
  { readonly result: Analytics },
  { readonly error: RequestError }
>(OVERVIEW_STATE_DEFINITION.source, OverviewRequestOperation.Analytics);
