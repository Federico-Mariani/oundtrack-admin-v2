import type { GameModeInfo } from './game-mode-info.model';

export const GAME_MODE_LIMITS = {
  totalRounds: { min: 1, max: 50 },
  totalHintsForRound: { min: 0, max: 5 },
  totalSecondsForRespond: { min: 1, max: 300 },
  maxPoints: { min: 1, max: 10_000 },
  percentageOfSimilarity: { min: 1, max: 100 },
} as const;

export type GameModeField = keyof typeof GAME_MODE_LIMITS;
export const GAME_MODE_FIELDS = Object.keys(GAME_MODE_LIMITS) as Array<GameModeField>;
export const GAME_MODE_EDITABLE_FIELDS = GAME_MODE_FIELDS.filter(
  (field) => field !== 'percentageOfSimilarity',
);
export type GameModeSettings = Readonly<
  Record<(typeof GAME_MODE_EDITABLE_FIELDS)[number], number>
> & {
  readonly percentageOfSimilarity: number | null;
};
export interface GameMode extends GameModeSettings {
  readonly id: string;
  readonly title: string;
  readonly info: ReadonlyArray<GameModeInfo>;
  readonly revision: number;
}

export function isGameModeValue(field: GameModeField, value: unknown): value is number {
  const { min, max } = GAME_MODE_LIMITS[field];
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= min && value <= max;
}
