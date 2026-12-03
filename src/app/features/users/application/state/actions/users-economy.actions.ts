import { createRequestActions } from '@shared/state/ngrx/create-request-actions';
import type { RequestError } from '@shared/state/request/request-error';
import type { PlayerQuery } from '../../../application/queries/users-directory.query';
import type { PlayerEconomy } from '../../../domain/models/player-economy.model';
import { USERS_STATE_DEFINITION } from '../users-state-definition';
import { UsersRequestOperation } from '../users-request-operation';
export const UsersEconomyActions = createRequestActions<
  PlayerQuery,
  { readonly result: PlayerEconomy },
  { readonly error: RequestError }
>(USERS_STATE_DEFINITION.source, UsersRequestOperation.Economy);
