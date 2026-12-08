import type { CreateGameModeCommand } from '../../application/commands/create-game-mode.command';
import { assessGameMode, type GameModeDraft } from './game-mode-draft.form';
import {
  assessGameModeContent,
  type GameModeContentDraft,
  type GameModeImageFiles,
} from './game-mode-content.form';

export function assessCreateMode(
  draft: GameModeDraft,
  content: GameModeContentDraft,
  files: GameModeImageFiles,
): CreateGameModeCommand | null {
  const { settings } = assessGameMode(draft);
  const assessment = assessGameModeContent(content, files, []);
  return settings && !assessment.needsLocale && !Object.keys(assessment.issues).length
    ? { ...settings, info: assessment.commands, percentageOfSimilarity: null }
    : null;
}
