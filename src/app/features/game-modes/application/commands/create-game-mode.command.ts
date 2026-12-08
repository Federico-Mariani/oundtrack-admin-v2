import type { GameModeSettings } from '../../domain/models/game-modes.model';
import type { GameModeInfoCommand } from './game-mode-info.command';

export interface CreateGameModeCommand extends Omit<GameModeSettings, 'percentageOfSimilarity'> {
  readonly info: ReadonlyArray<GameModeInfoCommand>;
  readonly percentageOfSimilarity: null;
}
