export interface TimeBonusTier {
  readonly maxElapsedSeconds: number;
  readonly bonus: number;
}

/** Null retains the maximum defined by each game mode. */
export interface RoundScoring {
  readonly maxPoints: number | null;
  readonly timeBonusTiers: ReadonlyArray<TimeBonusTier>;
}
