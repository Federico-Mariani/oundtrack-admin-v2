export interface GameStatistics {
  readonly reliable: boolean;
  readonly totals: {
    readonly games: number;
    readonly completedGames: number;
    readonly interruptedGames: number;
    readonly wins: number;
    readonly draws: number;
    readonly losses: number;
    readonly accuracy: number | null;
    readonly totalScore: number;
  };
}

export interface PlayerProgression {
  readonly progression: {
    readonly level: number;
    readonly maximumLevel: number;
    readonly totalXp: number;
  };
  readonly ranked: GameStatistics;
  readonly friendly: GameStatistics;
}

export interface PlayerMatch {
  readonly id: string;
  readonly gameId: string | null;
  readonly kind: string;
  readonly status: string;
  readonly createdAt: number;
  readonly updatedAt: number;
}
