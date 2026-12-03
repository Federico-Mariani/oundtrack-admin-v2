import { createRequestActions } from '@shared/state/ngrx/create-request-actions';
import type { RequestError } from '@shared/state/request/request-error';
import type { UsersDirectoryQuery } from '../../../application/queries/users-directory.query';
import type { PlayerAccount, SupportPage } from '../../../domain/models/player-account.model';
import { USERS_STATE_DEFINITION } from '../users-state-definition';
import { UsersRequestOperation } from '../users-request-operation';
export const UsersListActions = createRequestActions<
  UsersDirectoryQuery,
  { readonly result: SupportPage<PlayerAccount> },
  { readonly error: RequestError }
>(USERS_STATE_DEFINITION.source, UsersRequestOperation.List);
