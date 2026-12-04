import { createRequestActions } from '@shared/state/ngrx/create-request-actions';
import type { RequestError } from '@shared/state/request/request-error';
import type { PlayerHistoryQuery } from '../../queries/users-directory.query';
import type { SupportPage } from '../../../domain/models/player-account.model';
import type { PlayerSoloGame } from '../../../domain/models/player-solo-game.model';
import { USERS_STATE_DEFINITION } from '../users-state-definition';
import { UsersRequestOperation } from '../users-request-operation';

export const UsersSoloGamesActions = createRequestActions<
  PlayerHistoryQuery,
  { readonly query: PlayerHistoryQuery; readonly result: SupportPage<PlayerSoloGame> },
  { readonly query: PlayerHistoryQuery; readonly error: RequestError }
>(USERS_STATE_DEFINITION.source, UsersRequestOperation.SoloGames);
