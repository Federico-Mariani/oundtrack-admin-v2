import type { PlayerAccount } from './player-account.model';
import type { PlayerUsernameEvent } from './player-username-event.model';

export interface PlayerProfile {
  readonly account: PlayerAccount;
  readonly lives: {
    readonly remaining: number;
    readonly maxRegeneratingLives: number;
    readonly nextLifeAt: number | null;
  } | null;
  readonly usernameHistory: ReadonlyArray<PlayerUsernameEvent>;
}
