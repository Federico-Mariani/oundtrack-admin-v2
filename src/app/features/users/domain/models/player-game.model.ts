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

export interface PlayerGame {
  readonly overview: {
    readonly progression: {
      readonly level: number;
      readonly maximumLevel: number;
      readonly totalXp: number;
    };
    readonly ranked: GameStatistics;
    readonly friendly: GameStatistics;
  };
  readonly matches: ReadonlyArray<{
    readonly id: string;
    readonly gameId: string | null;
    readonly kind: string;
    readonly status: string;
    readonly createdAt: number;
    readonly updatedAt: number;
  }>;
}
