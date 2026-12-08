import type { GameModeInfoCommand } from '../../application/commands/game-mode-info.command';
import {
  GAME_MODE_LANGUAGES,
  GameModeLanguage,
  type GameModeInfo,
} from '../../domain/models/game-mode-info.model';

export const GAME_MODE_TEXT_LIMITS = { name: 120, description: 1000 } as const;

export interface GameModeLocaleDraft {
  readonly name: string;
  readonly description: string;
  readonly clearImage: boolean;
}

export type GameModeContentDraft = Record<GameModeLanguage, GameModeLocaleDraft>;
export type GameModeContentIssue = 'name' | 'description' | 'required';
export type GameModeImageFiles = Readonly<Record<GameModeLanguage, string | null>>;

export function createGameModeContentDraft(
  info: ReadonlyArray<GameModeInfo> = [],
): GameModeContentDraft {
  function localeDraft(language: GameModeLanguage): GameModeLocaleDraft {
    const current = info.find((entry) => entry.language === language);
    return {
      name: current?.name ?? '',
      description: current?.description ?? '',
      clearImage: false,
    };
  }
  return {
    [GameModeLanguage.Italian]: localeDraft(GameModeLanguage.Italian),
    [GameModeLanguage.English]: localeDraft(GameModeLanguage.English),
  };
}

export function sameModeContent(left: GameModeContentDraft, right: GameModeContentDraft): boolean {
  return GAME_MODE_LANGUAGES.every((language) => {
    const before = left[language];
    const after = right[language];
    return (
      before.name === after.name &&
      before.description === after.description &&
      before.clearImage === after.clearImage
    );
  });
}

export function assessGameModeContent(
  draft: GameModeContentDraft,
  files: GameModeImageFiles,
  original: ReadonlyArray<GameModeInfo>,
): {
  readonly commands: ReadonlyArray<GameModeInfoCommand>;
  readonly issues: Readonly<Partial<Record<GameModeLanguage, ReadonlyArray<GameModeContentIssue>>>>;
  readonly needsLocale: boolean;
} {
  const commands = new Array<GameModeInfoCommand>();
  const issues: Partial<Record<GameModeLanguage, Array<GameModeContentIssue>>> = {};
  let named = false;
  for (const language of GAME_MODE_LANGUAGES) {
    const { name: rawName, description: rawDescription, clearImage } = draft[language];
    const name = rawName.trim();
    const description = rawDescription.trim() || null;
    const before = original.find((entry) => entry.language === language);
    const imageFileKey = files[language];
    if (!name && !description && !imageFileKey && !before) continue;
    const invalid = new Array<GameModeContentIssue>();
    if (!name) invalid.push('required');
    if (name.length > GAME_MODE_TEXT_LIMITS.name) invalid.push('name');
    if ((description?.length ?? 0) > GAME_MODE_TEXT_LIMITS.description) invalid.push('description');
    if (invalid.length) issues[language] = invalid;
    if (name) named = true;
    const priorDescription = before?.description === '' ? null : (before?.description ?? null);
    if (
      name !== before?.name ||
      description !== priorDescription ||
      imageFileKey ||
      (clearImage && Boolean(before.image))
    ) {
      commands.push({
        language,
        name,
        description,
        ...(imageFileKey ? { imageFileKey } : clearImage ? { clearImage: true } : {}),
      });
    }
  }
  return { commands, issues, needsLocale: !named };
}
