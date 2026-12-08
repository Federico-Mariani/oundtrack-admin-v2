import {
  GAME_MODE_EDITABLE_FIELDS,
  isGameModeValue,
  type GameMode,
} from '../../domain/models/game-modes.model';

function isRecord(input: unknown): input is Record<string, unknown> {
  return typeof input === 'object' && input !== null && !Array.isArray(input);
}

function decodeMode(input: unknown): GameMode {
  if (
    !isRecord(input) ||
    typeof input['id'] !== 'string' ||
    !input['id'].trim() ||
    typeof input['title'] !== 'string' ||
    !input['title'].trim() ||
    typeof input['revision'] !== 'number' ||
    !Number.isSafeInteger(input['revision']) ||
    input['revision'] < 0 ||
    !GAME_MODE_EDITABLE_FIELDS.every((field) => Number.isSafeInteger(input[field])) ||
    (input['percentageOfSimilarity'] !== null &&
      !Number.isSafeInteger(input['percentageOfSimilarity']))
  )
    throw new TypeError('Invalid game mode response');
  return {
    id: input['id'],
    title: input['title'],
    revision: input['revision'],
    totalRounds: input['totalRounds'] as number,
    totalHintsForRound: input['totalHintsForRound'] as number,
    totalSecondsForRespond: input['totalSecondsForRespond'] as number,
    maxPoints: input['maxPoints'] as number,
    percentageOfSimilarity: input['percentageOfSimilarity'] as number | null,
  };
}

export function decodeGameModes(input: unknown): ReadonlyArray<GameMode> {
  if (!isRecord(input) || !Array.isArray(input['data']))
    throw new TypeError('Invalid game modes list');
  // Stored values may predate the editor limits. Keep them visible so an admin can correct them.
  const modes = input['data'].map(decodeMode);
  if (new Set(modes.map((mode) => mode.id)).size !== modes.length)
    throw new TypeError('Duplicate game mode identity');
  return modes;
}

export function decodeSavedGameMode(
  input: unknown,
  id: string,
  expectedRevision: number,
): GameMode {
  const mode = decodeMode(isRecord(input) ? input['data'] : undefined);
  if (
    mode.id !== id ||
    mode.revision < expectedRevision ||
    !GAME_MODE_EDITABLE_FIELDS.every((field) => isGameModeValue(field, mode[field]))
  )
    throw new TypeError('Invalid game mode save response');
  return mode;
}

export function decodeCreatedGameMode(input: unknown): GameMode {
  const mode = decodeMode(isRecord(input) ? input['data'] : undefined);
  if (
    mode.percentageOfSimilarity !== null ||
    !GAME_MODE_EDITABLE_FIELDS.every((field) => isGameModeValue(field, mode[field]))
  )
    throw new TypeError('Invalid game mode creation response');
  return mode;
}
