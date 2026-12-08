import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { form } from '@angular/forms/signals';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { BrnDialogRef, injectBrnDialogContext } from '@spartan-ng/brain/dialog';
import { RequestErrorCode } from '@shared/state/request/request-error';
import { Button } from '@shared/ui/button/button';
import { FocusInvalidOnSubmit } from '@shared/ui/form-focus/focus-invalid-on-submit';
import { FormSection } from '@shared/ui/form-section/form-section';
import type { ModalContent } from '@shared/ui/modal/modal-content';
import { ModalFrame } from '@shared/ui/modal/modal-frame';
import { NumberInput } from '@shared/ui/number-input/number-input';
import { Reveal } from '@shared/ui/motion/reveal';
import { GameModesFacade } from '../../../application/state/facades/game-modes.facade';
import {
  GAME_MODE_EDITABLE_FIELDS,
  GAME_MODE_LIMITS,
  type GameMode,
  type GameModeField,
} from '../../../domain/models/game-modes.model';
import { assessCreateMode } from '../../forms/create-game-mode.form';
import { assessGameMode, createGameModeDraft } from '../../forms/game-mode-draft.form';
import { createGameModeContentDraft } from '../../forms/game-mode-content.form';
import {
  GAME_MODE_CONTENT_IMAGES_PROVIDERS,
  GameModeContentImages,
} from '../../services/game-mode-content-images.service';
import { GameModeContentEditor } from '../game-mode-content-editor/game-mode-content-editor';

@Component({
  selector: 'app-game-mode-create',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    Button,
    FocusInvalidOnSubmit,
    FormSection,
    ModalFrame,
    NumberInput,
    Reveal,
    GameModeContentEditor,
    TranslocoDirective,
  ],
  providers: GAME_MODE_CONTENT_IMAGES_PROVIDERS,
  templateUrl: './game-mode-create.html',
})
export class GameModeCreate implements ModalContent<undefined, GameMode> {
  readonly params = injectBrnDialogContext<{ params: undefined }>().params;
  readonly ref = inject<BrnDialogRef<GameMode>>(BrnDialogRef);
  private readonly modes = inject(GameModesFacade);
  private readonly i18n = inject(TranslocoService);
  private readonly draft = signal(createGameModeDraft());
  protected readonly content = signal(createGameModeContentDraft());
  protected readonly images = inject(GameModeContentImages);
  protected readonly submitAttempt = signal(0);
  protected readonly submitted = computed(() => this.submitAttempt() > 0);
  private readonly assessment = computed(() => assessGameMode(this.draft()));
  protected readonly fields = form(this.draft);
  protected readonly settingKeys = GAME_MODE_EDITABLE_FIELDS;
  protected readonly limits = GAME_MODE_LIMITS;
  protected readonly pending = this.modes.requests.create.isLoading;
  protected readonly failure = this.modes.requests.create.error;
  protected readonly ambiguous = computed(() => {
    const code = this.failure()?.code;
    return (
      code === RequestErrorCode.Network ||
      code === RequestErrorCode.Server ||
      code === RequestErrorCode.Unknown
    );
  });

  constructor() {
    effect(() => {
      const mode = this.modes.data.created();
      if (mode)
        untracked(() => {
          this.ref.close(mode);
        });
    });
  }

  protected messages(field: GameModeField): ReadonlyArray<string> {
    return this.submitted() && this.assessment().invalid.includes(field)
      ? [this.i18n.translate('gameModes.editor.validation.range', GAME_MODE_LIMITS[field])]
      : [];
  }

  protected submit(event: Event): void {
    event.preventDefault();
    if (this.pending() || this.ambiguous() || this.images.checking() || this.images.invalid())
      return;
    this.submitAttempt.update((attempt) => attempt + 1);
    const command = assessCreateMode(this.draft(), this.content(), this.images.keys());
    if (command) this.modes.actions.create(command);
  }
}
