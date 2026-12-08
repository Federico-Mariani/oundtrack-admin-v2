import type { GameModeSettings } from '../../domain/models/game-modes.model';

export const GameModeLanguage = {
  Italian: 'it-IT',
  English: 'en-EN',
} as const;
export type GameModeLanguage = (typeof GameModeLanguage)[keyof typeof GameModeLanguage];

export interface CreateGameModeCommand extends Omit<GameModeSettings, 'percentageOfSimilarity'> {
  readonly name: string;
  readonly language: GameModeLanguage;
  readonly description?: string;
  readonly percentageOfSimilarity: null;
}
