import {
  GAME_MODE_LANGUAGES,
  type GameModeInfo,
  type GameModeLanguage,
} from '../../domain/models/game-mode-info.model';
import {
  createGameModeContentDraft,
  type GameModeContentDraft,
  type GameModeImageFiles,
} from './game-mode-content.form';

export type GameModeContentOverlap = 'name' | 'description' | 'image';

function imageIdentity(link: string | null | undefined): string | null {
  if (!link) return null;
  try {
    const url = new URL(link);
    return url.origin + url.pathname;
  } catch {
    return link.split(/[?#]/, 1)[0];
  }
}

export function rebaseGameModeContent(
  before: ReadonlyArray<GameModeInfo>,
  edited: GameModeContentDraft,
  current: ReadonlyArray<GameModeInfo>,
  files: GameModeImageFiles,
): { readonly draft: GameModeContentDraft; readonly overlap: ReadonlyArray<string> } {
  const original = createGameModeContentDraft(before);
  const updated = createGameModeContentDraft(current);
  const overlap = new Array<string>();
  for (const language of GAME_MODE_LANGUAGES) {
    const local = edited[language];
    const old = original[language];
    const next = updated[language];
    const changed = (field: 'name' | 'description'): boolean => local[field] !== old[field];
    const compare = (field: 'name' | 'description'): string => {
      if (!changed(field)) return next[field];
      if (next[field] !== old[field] && local[field] !== next[field])
        overlap.push(language + '|' + field);
      return local[field];
    };
    const imageFor = (info: ReadonlyArray<GameModeInfo>, locale: GameModeLanguage): string | null =>
      imageIdentity(info.find((entry) => entry.language === locale)?.image);
    const lastImage = imageFor(current, language);
    if (
      (files[language] || (local.clearImage && lastImage)) &&
      imageFor(before, language) !== lastImage
    )
      overlap.push(language + '|image');
    updated[language] = {
      name: compare('name'),
      description: compare('description'),
      clearImage: local.clearImage && lastImage !== null,
    };
  }
  return { draft: updated, overlap };
}
