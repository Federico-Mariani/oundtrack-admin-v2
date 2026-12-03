import type { PlayerAccount } from './player-account.model';

export interface PlayerProfile {
  readonly account: PlayerAccount;
  readonly lives: {
    readonly remaining: number;
    readonly maxRegeneratingLives: number;
    readonly nextLifeAt: number | null;
  } | null;
  readonly usernameHistory: ReadonlyArray<{
    readonly id: string;
    readonly actorId: string;
    readonly action: string;
    readonly previousFullUsername: string | null;
    readonly nextFullUsername: string | null;
    readonly createdAt: number;
  }>;
}
