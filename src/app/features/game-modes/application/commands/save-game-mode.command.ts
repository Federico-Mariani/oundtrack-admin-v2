import type { GameModeSettings } from '../../domain/models/game-modes.model';

export interface SaveGameModeCommand {
  readonly id: string;
  readonly expectedRevision: number;
  readonly settings: GameModeSettings;
}
