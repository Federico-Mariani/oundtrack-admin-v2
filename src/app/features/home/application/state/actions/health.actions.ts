import { createEmptyRequestActions } from '@shared/state/ngrx/create-request-actions';
import type { RequestError } from '@shared/state/request/request-error';
import type { ServerHealth } from '../../../domain/models/server-health.model';
import { OVERVIEW_STATE_DEFINITION } from '../overview-state-definition';
import { OverviewRequestOperation } from '../overview-request-operation';

export const HealthActions = createEmptyRequestActions<
  { readonly result: ServerHealth },
  { readonly error: RequestError }
>(OVERVIEW_STATE_DEFINITION.source, OverviewRequestOperation.Health);
