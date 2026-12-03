import type { Observable } from 'rxjs';
import type { PlayerAccount, SupportPage } from '../../domain/models/player-account.model';
import type {
  PlayerEconomy,
  PlayerOrder,
  PlayerTransaction,
} from '../../domain/models/player-economy.model';
import type { PlayerGame } from '../../domain/models/player-game.model';
import type { PlayerProfile } from '../../domain/models/player-profile.model';
import type {
  UsersDirectoryQuery,
  PlayerHistoryQuery,
  PlayerQuery,
} from '../queries/users-directory.query';
import type { GrantUsernameCommand } from '../commands/grant-username.command';

export interface UsersSupportRepositoryPort {
  list(query: UsersDirectoryQuery): Observable<SupportPage<PlayerAccount>>;
  profile(query: PlayerQuery): Observable<PlayerProfile>;
  game(query: PlayerQuery): Observable<PlayerGame>;
  economy(query: PlayerQuery): Observable<PlayerEconomy>;
  transactions(query: PlayerHistoryQuery): Observable<SupportPage<PlayerTransaction>>;
  orders(query: PlayerHistoryQuery): Observable<SupportPage<PlayerOrder>>;
  grant(command: GrantUsernameCommand): Observable<{ readonly remainingCredits: number }>;
}
