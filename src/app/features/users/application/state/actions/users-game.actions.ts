import { createRequestActions } from '@shared/state/ngrx/create-request-actions';
import type { RequestError } from '@shared/state/request/request-error';
import type { PlayerQuery } from '../../../application/queries/users-directory.query';
import type { PlayerProgression } from '../../../domain/models/player-game.model';
import { USERS_STATE_DEFINITION } from '../users-state-definition';
import { UsersRequestOperation } from '../users-request-operation';
export const UsersGameActions = createRequestActions<
  PlayerQuery,
  { readonly result: PlayerProgression },
  { readonly error: RequestError }
>(USERS_STATE_DEFINITION.source, UsersRequestOperation.Game);
