import type { RequestError } from '@shared/state/request/request-error';
import type { RequestState } from '@shared/state/request/request-state';
import { idleRequest } from '@shared/state/request/request-state.transitions';
import type { PlayerAccount, SupportPage } from '../../domain/models/player-account.model';
import type { PlayerProfile } from '../../domain/models/player-profile.model';
import type { PlayerGame } from '../../domain/models/player-game.model';
import type {
  PlayerEconomy,
  PlayerTransaction,
  PlayerOrder,
} from '../../domain/models/player-economy.model';
export interface UsersState {
  readonly list: SupportPage<PlayerAccount> | null;
  readonly listRequest: RequestState<RequestError>;
  readonly profile: PlayerProfile | null;
  readonly profileRequest: RequestState<RequestError>;
  readonly game: PlayerGame | null;
  readonly gameRequest: RequestState<RequestError>;
  readonly economy: PlayerEconomy | null;
  readonly economyRequest: RequestState<RequestError>;
  readonly transactions: SupportPage<PlayerTransaction> | null;
  readonly transactionsRequest: RequestState<RequestError>;
  readonly orders: SupportPage<PlayerOrder> | null;
  readonly ordersRequest: RequestState<RequestError>;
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
  economy: null,
  economyRequest: idleRequest(),
  transactions: null,
  transactionsRequest: idleRequest(),
  orders: null,
  ordersRequest: idleRequest(),
  grant: null,
  grantRequest: idleRequest(),
};
