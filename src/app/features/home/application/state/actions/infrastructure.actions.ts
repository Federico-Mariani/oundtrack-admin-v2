import { createEmptyRequestActions } from '@shared/state/ngrx/create-request-actions';
import type { RequestError } from '@shared/state/request/request-error';
import type { InfrastructureMetrics } from '../../../domain/models/infrastructure-metrics.model';
import { OVERVIEW_STATE_DEFINITION } from '../overview-state-definition';
import { OverviewRequestOperation } from '../overview-request-operation';

export const InfrastructureActions = createEmptyRequestActions<
  { readonly result: InfrastructureMetrics },
  { readonly error: RequestError }
>(OVERVIEW_STATE_DEFINITION.source, OverviewRequestOperation.Infrastructure);
