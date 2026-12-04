import { createRequestActions } from '@shared/state/ngrx/create-request-actions';
import type { RequestError } from '@shared/state/request/request-error';
import type { SetPlayerModerationCommand } from '../../commands/set-player-moderation.command';
import { USERS_STATE_DEFINITION } from '../users-state-definition';
import { UsersRequestOperation } from '../users-request-operation';

export const UsersSetModerationActions = createRequestActions<
  SetPlayerModerationCommand,
  { readonly blocked: boolean },
  { readonly error: RequestError }
>(USERS_STATE_DEFINITION.source, UsersRequestOperation.SetModeration);
