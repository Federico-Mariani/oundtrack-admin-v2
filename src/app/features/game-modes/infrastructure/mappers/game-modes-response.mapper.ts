import { GAME_MODE_LANGUAGES, type GameModeInfo } from '../../domain/models/game-mode-info.model';
import {
  GAME_MODE_EDITABLE_FIELDS,
  isGameModeValue,
  type GameMode,
} from '../../domain/models/game-modes.model';

function isRecord(input: unknown): input is Record<string, unknown> {
  return typeof input === 'object' && input !== null && !Array.isArray(input);
}

function decodeInfo(input: unknown): GameModeInfo {
  if (!isRecord(input)) throw new TypeError('Invalid game mode content');
  const language = GAME_MODE_LANGUAGES.find((locale) => locale === input['language']);
  const { name, description, image } = input;
  if (
    !language ||
    typeof name !== 'string' ||
    !name.trim() ||
    (description !== null && typeof description !== 'string') ||
    (image !== null && (typeof image !== 'string' || !/^https?:\/\//i.test(image)))
  )
    throw new TypeError('Invalid game mode content');
  return { language, name, description, image };
}

function decodeModeInfo(input: unknown): ReadonlyArray<GameModeInfo> {
  if (!Array.isArray(input)) throw new TypeError('Invalid game mode content list');
  const entries = input.map(decodeInfo);
  if (new Set(entries.map(({ language }) => language)).size !== entries.length)
    throw new TypeError('Duplicate game mode language');
  return entries;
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
    info: decodeModeInfo(input['info']),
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
