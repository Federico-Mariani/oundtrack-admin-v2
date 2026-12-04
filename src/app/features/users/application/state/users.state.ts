import type { RefundReceipt } from '../../domain/models/refund-receipt.model';
import type { RequestError } from '@shared/state/request/request-error';
import type { RequestState } from '@shared/state/request/request-state';
import { idleRequest } from '@shared/state/request/request-state.transitions';
import type { PlayerAccount, SupportPage } from '../../domain/models/player-account.model';
import type { PlayerModeration } from '../../domain/models/player-moderation.model';
import type { PlayerProfile } from '../../domain/models/player-profile.model';
import type { PlayerProgression, PlayerMatch } from '../../domain/models/player-game.model';
import type { PlayerUsernameEvent } from '../../domain/models/player-username-event.model';
import type { PlayerSoloGame } from '../../domain/models/player-solo-game.model';
import type { PlayerHistoryQuery } from '../queries/users-directory.query';
import type {
  PlayerWallet,
  PlayerInventoryItem,
  PlayerTransaction,
  PlayerOrder,
} from '../../domain/models/player-economy.model';
export interface UsersState {
  readonly list: SupportPage<PlayerAccount> | null;
  readonly listRequest: RequestState<RequestError>;
  readonly profile: PlayerProfile | null;
  readonly profileRequest: RequestState<RequestError>;
  readonly game: PlayerProgression | null;
  readonly gameRequest: RequestState<RequestError>;
  readonly recentMatches: SupportPage<PlayerMatch> | null;
  readonly recentMatchesQuery: PlayerHistoryQuery | null;
  readonly recentMatchesRequest: RequestState<RequestError>;
  readonly usernameHistory: SupportPage<PlayerUsernameEvent> | null;
  readonly usernameHistoryQuery: PlayerHistoryQuery | null;
  readonly usernameHistoryRequest: RequestState<RequestError>;
  readonly soloGames: SupportPage<PlayerSoloGame> | null;
  readonly soloGamesQuery: PlayerHistoryQuery | null;
  readonly soloGamesRequest: RequestState<RequestError>;
  readonly economy: PlayerWallet | null;
  readonly economyRequest: RequestState<RequestError>;
  readonly inventory: ReadonlyArray<PlayerInventoryItem> | null;
  readonly inventoryRequest: RequestState<RequestError>;
  readonly transactions: SupportPage<PlayerTransaction> | null;
  readonly transactionsRequest: RequestState<RequestError>;
  readonly orders: SupportPage<PlayerOrder> | null;
  readonly ordersRequest: RequestState<RequestError>;
  readonly moderation: PlayerModeration | null;
  readonly moderationRequest: RequestState<RequestError>;
  readonly setModerationRequest: RequestState<RequestError>;
  readonly receipt: RefundReceipt | null;
  readonly refundRequest: RequestState<RequestError>;
  readonly grant: { readonly remainingCredits: number } | null;
  readonly grantRequest: RequestState<RequestError>;
}
export const initialUsersState: UsersState = {
  list: null,
  listRequest: idleRequest(),
  profile: null,
  profileRequest: idleRequest(),
  game: null,
  gameRequest: idleRequest(),
  recentMatches: null,
  recentMatchesQuery: null,
  recentMatchesRequest: idleRequest(),
  usernameHistory: null,
  usernameHistoryQuery: null,
  usernameHistoryRequest: idleRequest(),
  soloGames: null,
  soloGamesQuery: null,
  soloGamesRequest: idleRequest(),
  economy: null,
  economyRequest: idleRequest(),
  inventory: null,
  inventoryRequest: idleRequest(),
  transactions: null,
  transactionsRequest: idleRequest(),
  orders: null,
  ordersRequest: idleRequest(),
  moderation: null,
  moderationRequest: idleRequest(),
  setModerationRequest: idleRequest(),
  receipt: null,
  refundRequest: idleRequest(),
  grant: null,
  grantRequest: idleRequest(),
};
