import { ChangeDetectionStrategy, Component, computed, inject, input, model } from '@angular/core';
import { form } from '@angular/forms/signals';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { provideIcons } from '@ng-icons/core';
import { lucideImage } from '@ng-icons/lucide';
import { Button } from '@shared/ui/button/button';
import { FormSection } from '@shared/ui/form-section/form-section';
import { ImageUploadField } from '@shared/ui/image-upload-field/image-upload-field';
import { TextInput } from '@shared/ui/text-input/text-input';
import { Textarea } from '@shared/ui/textarea/textarea';
import {
  GAME_MODE_LANGUAGES,
  type GameModeInfo,
  type GameModeLanguage,
} from '../../../domain/models/game-mode-info.model';
import {
  assessGameModeContent,
  GAME_MODE_TEXT_LIMITS,
  type GameModeContentDraft,
} from '../../forms/game-mode-content.form';
import { GameModeContentImages } from '../../services/game-mode-content-images.service';

@Component({
  selector: 'app-game-mode-content-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './game-mode-content-editor.html',
  imports: [Button, FormSection, ImageUploadField, TextInput, Textarea, TranslocoDirective],
  providers: [provideIcons({ lucideImage })],
  host: { class: 'grid min-w-0 gap-(--layout-panel)' },
})
export class GameModeContentEditor {
  private readonly i18n = inject(TranslocoService);
  protected readonly images = inject(GameModeContentImages);
  readonly draft = model.required<GameModeContentDraft>();
  readonly saved = input<ReadonlyArray<GameModeInfo>>([]);
  readonly disabled = input(false);
  readonly submitted = input(false);
  protected readonly fields = form(this.draft);
  protected readonly languages = GAME_MODE_LANGUAGES;
  protected readonly assessment = computed(() =>
    assessGameModeContent(this.draft(), this.images.keys(), this.saved()),
  );

  protected existingImage(language: GameModeLanguage): string | null {
    return this.saved().find((entry) => entry.language === language)?.image ?? null;
  }

  protected messages(
    language: GameModeLanguage,
    field: 'name' | 'description',
  ): ReadonlyArray<string> {
    if (!this.submitted()) return [];
    const issues = this.assessment().issues[language] ?? [];
    return issues
      .filter((issue) => issue === field || (field === 'name' && issue === 'required'))
      .map((issue) =>
        this.i18n.translate('gameModes.editor.content.validation.' + issue, GAME_MODE_TEXT_LIMITS),
      );
  }

  protected toggleRemoval(language: GameModeLanguage): void {
    this.fields[language].clearImage().value.update((removed) => !removed);
  }
}
