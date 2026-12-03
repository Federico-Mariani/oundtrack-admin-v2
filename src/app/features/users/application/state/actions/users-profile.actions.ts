import { createRequestActions } from '@shared/state/ngrx/create-request-actions';
import type { RequestError } from '@shared/state/request/request-error';
import type { PlayerQuery } from '../../../application/queries/users-directory.query';
import type { PlayerProfile } from '../../../domain/models/player-profile.model';
import { USERS_STATE_DEFINITION } from '../users-state-definition';
import { UsersRequestOperation } from '../users-request-operation';
export const UsersProfileActions = createRequestActions<
  PlayerQuery,
  { readonly result: PlayerProfile },
  { readonly error: RequestError }
>(USERS_STATE_DEFINITION.source, UsersRequestOperation.Profile);
