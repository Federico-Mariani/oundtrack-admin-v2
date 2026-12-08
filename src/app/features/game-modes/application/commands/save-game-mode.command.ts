import type { GameModeInfoCommand } from './game-mode-info.command';
import type { GameModeSettings } from '../../domain/models/game-modes.model';

export interface SaveGameModeCommand {
  readonly id: string;
  readonly expectedRevision: number;
  readonly info?: ReadonlyArray<GameModeInfoCommand>;
  readonly settings: Omit<GameModeSettings, 'percentageOfSimilarity'> &
    Partial<Pick<GameModeSettings, 'percentageOfSimilarity'>>;
}
