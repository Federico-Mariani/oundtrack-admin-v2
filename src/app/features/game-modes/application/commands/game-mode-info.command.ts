import type { GameModeLanguage } from '../../domain/models/game-mode-info.model';

export interface GameModeInfoCommand {
  readonly language: GameModeLanguage;
  readonly name: string;
  readonly description: string | null;
  readonly clearImage?: true;
  readonly imageFileKey?: string;
}
