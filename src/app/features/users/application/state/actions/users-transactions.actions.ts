import { createRequestActions } from '@shared/state/ngrx/create-request-actions';
import type { RequestError } from '@shared/state/request/request-error';
import type { PlayerHistoryQuery } from '../../../application/queries/users-directory.query';
import type { SupportPage } from '../../../domain/models/player-account.model';
import type { PlayerTransaction } from '../../../domain/models/player-economy.model';
import { USERS_STATE_DEFINITION } from '../users-state-definition';
import { UsersRequestOperation } from '../users-request-operation';
export const UsersTransactionsActions = createRequestActions<
  PlayerHistoryQuery,
  { readonly result: SupportPage<PlayerTransaction>; readonly append: boolean },
  { readonly error: RequestError }
>(USERS_STATE_DEFINITION.source, UsersRequestOperation.Transactions);
