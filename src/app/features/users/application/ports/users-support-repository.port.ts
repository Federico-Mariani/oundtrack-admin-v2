import type { Observable } from 'rxjs';
import type { PlayerAccount, SupportPage } from '../../domain/models/player-account.model';
import type {
  PlayerWallet,
  PlayerInventoryItem,
  PlayerOrder,
  PlayerTransaction,
} from '../../domain/models/player-economy.model';
import type { PlayerProgression, PlayerMatch } from '../../domain/models/player-game.model';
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
  game(query: PlayerQuery): Observable<PlayerProgression>;
  recentMatches(query: PlayerQuery): Observable<ReadonlyArray<PlayerMatch>>;
  economy(query: PlayerQuery): Observable<PlayerWallet>;
  inventory(query: PlayerQuery): Observable<ReadonlyArray<PlayerInventoryItem>>;
  transactions(query: PlayerHistoryQuery): Observable<SupportPage<PlayerTransaction>>;
  orders(query: PlayerHistoryQuery): Observable<SupportPage<PlayerOrder>>;
  grant(command: GrantUsernameCommand): Observable<{ readonly remainingCredits: number }>;
}
