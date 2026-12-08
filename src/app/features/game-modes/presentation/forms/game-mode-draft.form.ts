import {
  GAME_MODE_EDITABLE_FIELDS,
  GAME_MODE_FIELDS,
  isGameModeValue,
  type GameModeField,
  type GameModeSettings,
} from '../../domain/models/game-modes.model';

export type GameModeDraft = Record<GameModeField, string>;

export function createGameModeDraft(mode?: GameModeSettings): GameModeDraft {
  return {
    totalRounds: String(mode?.totalRounds ?? ''),
    totalHintsForRound: String(mode?.totalHintsForRound ?? ''),
    totalSecondsForRespond: String(mode?.totalSecondsForRespond ?? ''),
    maxPoints: String(mode?.maxPoints ?? ''),
    percentageOfSimilarity: String(mode?.percentageOfSimilarity ?? ''),
  };
}

export function sameGameModeDraft(a: GameModeDraft, b: GameModeDraft): boolean {
  return GAME_MODE_FIELDS.every((field) => a[field] === b[field]);
}

export function assessGameMode(draft: GameModeDraft): {
  readonly settings: GameModeSettings | null;
  readonly invalid: ReadonlyArray<GameModeField>;
} {
  const values = {
    totalRounds: Number(draft.totalRounds),
    totalHintsForRound: Number(draft.totalHintsForRound),
    totalSecondsForRespond: Number(draft.totalSecondsForRespond),
    maxPoints: Number(draft.maxPoints),
    percentageOfSimilarity:
      draft.percentageOfSimilarity === '' ? null : Number(draft.percentageOfSimilarity),
  };
  const invalid = GAME_MODE_EDITABLE_FIELDS.filter(
    (field) => !/^\d+$/.test(draft[field]) || !isGameModeValue(field, values[field]),
  );
  return { invalid, settings: invalid.length ? null : values };
}

export function rebaseGameModeDraft(
  previous: GameModeDraft,
  local: GameModeDraft,
  latest: GameModeDraft,
): { readonly draft: GameModeDraft; readonly overlap: ReadonlyArray<GameModeField> } {
  const draft = { ...latest };
  const overlap = new Array<GameModeField>();
  for (const field of GAME_MODE_FIELDS) {
    if (local[field] !== previous[field]) {
      draft[field] = local[field];
      if (latest[field] !== previous[field] && latest[field] !== local[field]) overlap.push(field);
    }
  }
  return { draft, overlap };
}

export function gameModeUpdateSettings(
  active: GameModeSettings,
  settings: GameModeSettings,
): Omit<GameModeSettings, 'percentageOfSimilarity'> &
  Partial<Pick<GameModeSettings, 'percentageOfSimilarity'>> {
  const { percentageOfSimilarity, ...editable } = settings;
  return active.percentageOfSimilarity === percentageOfSimilarity
    ? editable
    : { ...editable, percentageOfSimilarity };
}
