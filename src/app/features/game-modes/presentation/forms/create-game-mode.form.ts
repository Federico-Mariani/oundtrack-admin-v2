import {
  GameModeLanguage,
  type CreateGameModeCommand,
} from '../../application/commands/create-game-mode.command';
import { assessGameMode, createGameModeDraft, type GameModeDraft } from './game-mode-draft.form';

export const GAME_MODE_TEXT_LIMITS = { name: 120, description: 1000 } as const;

export interface CreateGameModeDraft extends GameModeDraft {
  name: string;
  language: string;
  description: string;
}

export type CreateGameModeField = keyof CreateGameModeDraft;

export function createModeDraft(): CreateGameModeDraft {
  return { ...createGameModeDraft(), name: '', language: '', description: '' };
}

export function assessCreateMode(draft: CreateGameModeDraft): {
  readonly command: CreateGameModeCommand | null;
  readonly invalid: ReadonlyArray<CreateGameModeField>;
} {
  const name = draft.name.trim();
  const description = draft.description.trim();
  const language = Object.values(GameModeLanguage).find((locale) => locale === draft.language);
  const assessment = assessGameMode(draft);
  const invalid: Array<CreateGameModeField> = [...assessment.invalid];
  if (!name || name.length > GAME_MODE_TEXT_LIMITS.name) invalid.push('name');
  if (description.length > GAME_MODE_TEXT_LIMITS.description) invalid.push('description');
  if (!language) invalid.push('language');
  return {
    invalid,
    command:
      invalid.length || !language || !assessment.settings
        ? null
        : {
            ...assessment.settings,
            name,
            language,
            ...(description ? { description } : {}),
            percentageOfSimilarity: null,
          },
  };
}
