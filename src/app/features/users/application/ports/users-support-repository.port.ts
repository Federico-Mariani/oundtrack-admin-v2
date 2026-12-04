import type { RefundPurchaseCommand } from '../commands/refund-purchase.command';
import type { RefundReceipt } from '../../domain/models/refund-receipt.model';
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
import type { PlayerUsernameEvent } from '../../domain/models/player-username-event.model';
import type { PlayerSoloGame } from '../../domain/models/player-solo-game.model';
import type {
  UsersDirectoryQuery,
  PlayerHistoryQuery,
  PlayerQuery,
} from '../queries/users-directory.query';
import type { SetPlayerModerationCommand } from '../commands/set-player-moderation.command';
import type { PlayerModeration } from '../../domain/models/player-moderation.model';
import type { GrantUsernameCommand } from '../commands/grant-username.command';

export interface UsersSupportRepositoryPort {
  list(query: UsersDirectoryQuery): Observable<SupportPage<PlayerAccount>>;
  profile(query: PlayerQuery): Observable<PlayerProfile>;
  game(query: PlayerQuery): Observable<PlayerProgression>;
  recentMatches(query: PlayerHistoryQuery): Observable<SupportPage<PlayerMatch>>;
  usernameHistory(query: PlayerHistoryQuery): Observable<SupportPage<PlayerUsernameEvent>>;
  soloGames(query: PlayerHistoryQuery): Observable<SupportPage<PlayerSoloGame>>;
  economy(query: PlayerQuery): Observable<PlayerWallet>;
  inventory(query: PlayerQuery): Observable<ReadonlyArray<PlayerInventoryItem>>;
  transactions(query: PlayerHistoryQuery): Observable<SupportPage<PlayerTransaction>>;
  orders(query: PlayerHistoryQuery): Observable<SupportPage<PlayerOrder>>;
  moderation(query: PlayerHistoryQuery): Observable<PlayerModeration>;
  setModeration(command: SetPlayerModerationCommand): Observable<null>;
  refund(command: RefundPurchaseCommand): Observable<RefundReceipt>;
  grant(command: GrantUsernameCommand): Observable<{ readonly remainingCredits: number }>;
}
