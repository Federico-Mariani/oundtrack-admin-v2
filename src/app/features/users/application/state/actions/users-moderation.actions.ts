import { createRequestActions } from '@shared/state/ngrx/create-request-actions';
import type { RequestError } from '@shared/state/request/request-error';
import type { PlayerHistoryQuery } from '../../queries/users-directory.query';
import type { PlayerModeration } from '../../../domain/models/player-moderation.model';
import { USERS_STATE_DEFINITION } from '../users-state-definition';
import { UsersRequestOperation } from '../users-request-operation';

export const UsersModerationActions = createRequestActions<
  PlayerHistoryQuery,
  { readonly result: PlayerModeration; readonly append: boolean },
  { readonly error: RequestError }
>(USERS_STATE_DEFINITION.source, UsersRequestOperation.Moderation);
