export const GAME_MODE_LIMITS = {
  totalRounds: { min: 1, max: 50 },
  totalHintsForRound: { min: 0, max: 5 },
  totalSecondsForRespond: { min: 1, max: 300 },
  maxPoints: { min: 1, max: 10_000 },
  percentageOfSimilarity: { min: 1, max: 100 },
} as const;

export type GameModeField = keyof typeof GAME_MODE_LIMITS;
export const GAME_MODE_FIELDS = Object.keys(GAME_MODE_LIMITS) as Array<GameModeField>;
export type GameModeSettings = Readonly<Record<GameModeField, number>>;
export interface GameMode extends GameModeSettings {
  readonly id: string;
  readonly title: string;
  readonly revision: number;
}

export function isGameModeValue(field: GameModeField, value: unknown): value is number {
  const { min, max } = GAME_MODE_LIMITS[field];
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= min && value <= max;
}
