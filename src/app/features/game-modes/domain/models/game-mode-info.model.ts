export const GameModeLanguage = { Italian: 'it-IT', English: 'en-EN' } as const;
export type GameModeLanguage = (typeof GameModeLanguage)[keyof typeof GameModeLanguage];
export const GAME_MODE_LANGUAGES: ReadonlyArray<GameModeLanguage> = Object.values(GameModeLanguage);

export interface GameModeInfo {
  readonly language: GameModeLanguage;
  readonly name: string;
  readonly description: string | null;
  readonly image: string | null;
}
