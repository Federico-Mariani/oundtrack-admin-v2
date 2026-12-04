import { createRequestActions } from '@shared/state/ngrx/create-request-actions';
import type { RequestError } from '@shared/state/request/request-error';
import type { GrantUsernameCommand } from '../../../application/commands/grant-username.command';
import { USERS_STATE_DEFINITION } from '../users-state-definition';
import { UsersRequestOperation } from '../users-request-operation';
export const UsersGrantActions = createRequestActions<
  GrantUsernameCommand,
  { readonly result: { readonly remainingCredits: number } },
  { readonly error: RequestError }
>(USERS_STATE_DEFINITION.source, UsersRequestOperation.Grant);
