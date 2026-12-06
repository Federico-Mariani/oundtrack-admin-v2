import { createFeature, createReducer, on } from '@ngrx/store';
import type { RequestError } from '@shared/state/request/request-error';
import type { RequestState } from '@shared/state/request/request-state';
import {
  failedRequest,
  idleRequest,
  pendingRequest,
  succeededRequest,
} from '@shared/state/request/request-state.transitions';
import type { Analytics } from '../../domain/models/analytics.model';
import type { InfrastructureMetrics } from '../../domain/models/infrastructure-metrics.model';
import { InfrastructureActions } from './actions/infrastructure.actions';
import type { ServerHealth } from '../../domain/models/server-health.model';
import { ActivityPeriod } from '../../domain/models/activity-period.model';
import { AnalyticsActions } from './actions/analytics.actions';
import { HealthActions } from './actions/health.actions';
import { OVERVIEW_STATE_DEFINITION } from './overview-state-definition';

interface OverviewState {
  readonly days: ActivityPeriod;
  readonly analytics: Analytics | null;
  readonly analyticsRequest: RequestState<RequestError>;
  readonly health: ServerHealth | null;
  readonly healthRequest: RequestState<RequestError>;
  readonly infrastructure: InfrastructureMetrics | null;
  readonly infrastructureRequest: RequestState<RequestError>;
}

const initial: OverviewState = {
  days: ActivityPeriod.Month,
  analytics: null,
  analyticsRequest: idleRequest(),
  health: null,
  healthRequest: idleRequest(),
  infrastructure: null,
  infrastructureRequest: idleRequest(),
};

export const overviewFeature = createFeature({
  name: OVERVIEW_STATE_DEFINITION.name,
  reducer: createReducer(
    initial,
    on(AnalyticsActions.requested, (state, { days }) => ({
      ...state,
      days,
      analytics: days === state.days ? state.analytics : null,
      analyticsRequest: pendingRequest(),
    })),
    on(AnalyticsActions.succeeded, (state, { result }) => ({
      ...state,
      analytics: result,
      analyticsRequest: succeededRequest(),
    })),
    on(AnalyticsActions.failed, (state, { error }) => ({
      ...state,
      analyticsRequest: failedRequest(error),
    })),
    on(AnalyticsActions.reset, (state) => ({
      ...state,
      days: initial.days,
      analytics: null,
      analyticsRequest: idleRequest(),
    })),
    on(HealthActions.requested, (state) => ({ ...state, healthRequest: pendingRequest() })),
    on(HealthActions.succeeded, (state, { result }) => ({
      ...state,
      health: result,
      healthRequest: succeededRequest(),
    })),
    on(HealthActions.failed, (state, { error }) => ({
      ...state,
      health: null,
      healthRequest: failedRequest(error),
    })),
    on(HealthActions.reset, (state) => ({ ...state, health: null, healthRequest: idleRequest() })),
    on(InfrastructureActions.requested, (state) => ({
      ...state,
      infrastructureRequest: pendingRequest(),
    })),
    on(InfrastructureActions.succeeded, (state, { result }) => ({
      ...state,
      infrastructure: result,
      infrastructureRequest: succeededRequest(),
    })),
    on(InfrastructureActions.failed, (state, { error }) => ({
      ...state,
      infrastructure: null,
      infrastructureRequest: failedRequest(error),
    })),
    on(InfrastructureActions.reset, (state) => ({
      ...state,
      infrastructure: null,
      infrastructureRequest: idleRequest(),
    })),
  ),
});
