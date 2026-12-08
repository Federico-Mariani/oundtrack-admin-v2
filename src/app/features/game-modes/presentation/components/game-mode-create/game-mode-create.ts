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
import { SelectField } from '@shared/ui/select-field/select-field';
import { TextInput } from '@shared/ui/text-input/text-input';
import { Textarea } from '@shared/ui/textarea/textarea';
import { GameModeLanguage } from '../../../application/commands/create-game-mode.command';
import { GameModesFacade } from '../../../application/state/facades/game-modes.facade';
import {
  GAME_MODE_EDITABLE_FIELDS,
  GAME_MODE_LIMITS,
  type GameMode,
} from '../../../domain/models/game-modes.model';
import {
  assessCreateMode,
  createModeDraft,
  GAME_MODE_TEXT_LIMITS,
  type CreateGameModeField,
} from '../../forms/create-game-mode.form';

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
    SelectField,
    TextInput,
    Textarea,
    TranslocoDirective,
  ],
  templateUrl: './game-mode-create.html',
})
export class GameModeCreate implements ModalContent<undefined, GameMode> {
  readonly params = injectBrnDialogContext<{ params: undefined }>().params;
  readonly ref = inject<BrnDialogRef<GameMode>>(BrnDialogRef);
  private readonly modes = inject(GameModesFacade);
  private readonly i18n = inject(TranslocoService);
  private readonly draft = signal(createModeDraft());
  private readonly submitted = signal(false);
  private readonly assessment = computed(() => assessCreateMode(this.draft()));
  protected readonly fields = form(this.draft);
  protected readonly settingKeys = GAME_MODE_EDITABLE_FIELDS;
  protected readonly limits = GAME_MODE_LIMITS;
  protected readonly textLimits = GAME_MODE_TEXT_LIMITS;
  protected readonly languages = GameModeLanguage;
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

  protected messages(field: CreateGameModeField): ReadonlyArray<string> {
    if (!this.submitted() || !this.assessment().invalid.includes(field)) return [];
    if (field === 'name' || field === 'description' || field === 'language') {
      return [this.i18n.translate('gameModes.editor.create.validation.' + field, this.textLimits)];
    }
    return [this.i18n.translate('gameModes.editor.validation.range', GAME_MODE_LIMITS[field])];
  }

  protected submit(event: Event): void {
    event.preventDefault();
    if (this.pending() || this.ambiguous()) return;
    this.submitted.set(true);
    const command = this.assessment().command;
    if (command) this.modes.actions.create(command);
  }
}
