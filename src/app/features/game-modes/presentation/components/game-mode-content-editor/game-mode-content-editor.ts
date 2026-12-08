import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  linkedSignal,
  model,
  untracked,
} from '@angular/core';
import { form } from '@angular/forms/signals';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { provideIcons } from '@ng-icons/core';
import { lucideImage } from '@ng-icons/lucide';
import { LanguageService } from '@app/core/i18n/language/language.service';
import { Button } from '@shared/ui/button/button';
import { FormSection } from '@shared/ui/form-section/form-section';
import { ImageUploadField } from '@shared/ui/image-upload-field/image-upload-field';
import { TextInput } from '@shared/ui/text-input/text-input';
import { Tabs } from '@shared/ui/tabs/tabs';
import { TabContent } from '@shared/ui/tabs/tab-content';
import { Textarea } from '@shared/ui/textarea/textarea';
import {
  GAME_MODE_LANGUAGES,
  type GameModeInfo,
  GameModeLanguage,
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
  imports: [
    Button,
    FormSection,
    ImageUploadField,
    TabContent,
    Tabs,
    TextInput,
    Textarea,
    TranslocoDirective,
  ],
  providers: [provideIcons({ lucideImage })],
  host: { class: 'grid min-w-0 gap-(--layout-panel)' },
})
export class GameModeContentEditor {
  private readonly i18n = inject(TranslocoService);
  private readonly language = inject(LanguageService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  protected readonly images = inject(GameModeContentImages);
  readonly draft = model.required<GameModeContentDraft>();
  readonly saved = input<ReadonlyArray<GameModeInfo>>([]);
  readonly disabled = input(false);
  readonly submitted = input(false);
  readonly submitAttempt = input(0);
  readonly modeId = input<string | null>(null);
  protected readonly fields = form(this.draft);
  protected readonly languages = GAME_MODE_LANGUAGES;
  protected readonly assessment = computed(() =>
    assessGameModeContent(this.draft(), this.images.keys(), this.saved()),
  );

  protected readonly activeLanguage = linkedSignal<
    { modeId: string | null; initial: GameModeLanguage },
    GameModeLanguage
  >({
    source: () => ({ modeId: this.modeId(), initial: this.initialLanguage() }),
    computation: (source, previous) =>
      previous?.source.modeId === source.modeId ? previous.value : source.initial,
  });

  constructor() {
    effect(() => {
      if (this.submitAttempt() > 0) {
        untracked(() => {
          this.revealInvalidLanguage();
        });
      }
    });
  }

  protected selectLanguage(value: string): void {
    const language = this.languages.find((candidate) => candidate === value);
    if (language) this.activeLanguage.set(language);
  }

  protected hasLanguageError(language: GameModeLanguage): boolean {
    const selection = this.images.byLanguage[language];
    return (
      selection.invalid() ||
      selection.multiple() ||
      (this.submitted() && this.hasContentError(language))
    );
  }

  protected existingImage(language: GameModeLanguage): string | null {
    return this.saved().find((entry) => entry.language === language)?.image ?? null;
  }

  protected messages(
    language: GameModeLanguage,
    field: 'name' | 'description',
  ): ReadonlyArray<string> {
    if (!this.submitted()) return [];
    const issues = this.assessment().issues[language] ?? [];
    if (
      field === 'name' &&
      this.assessment().needsLocale &&
      !Object.keys(this.assessment().issues).length &&
      this.activeLanguage() === language
    )
      return [this.i18n.translate('gameModes.editor.content.validation.locale')];
    return issues
      .filter((issue) => issue === field || (field === 'name' && issue === 'required'))
      .map((issue) =>
        this.i18n.translate('gameModes.editor.content.validation.' + issue, GAME_MODE_TEXT_LIMITS),
      );
  }

  protected toggleRemoval(language: GameModeLanguage): void {
    this.fields[language].clearImage().value.update((removed) => !removed);
  }

  private initialLanguage(): GameModeLanguage {
    const preferred =
      this.language.activeLanguage() === 'it' ? GameModeLanguage.Italian : GameModeLanguage.English;
    const available = this.saved();
    return available.some(({ language }) => language === preferred)
      ? preferred
      : (available.at(0)?.language ?? preferred);
  }

  private hasContentError(language: GameModeLanguage): boolean {
    return (this.assessment().issues[language]?.length ?? 0) > 0;
  }

  private revealInvalidLanguage(): void {
    const current = this.activeLanguage();
    const target = this.hasLanguageError(current)
      ? current
      : (this.languages.find((language) => this.hasLanguageError(language)) ??
        (this.assessment().needsLocale ? current : undefined));
    if (!target) return;
    this.activeLanguage.set(target);
    // The page-level submit focus may run before Spartan exposes the newly selected panel.
    // Scope the final focus to the visible localized panel, never the hidden duplicate.
    afterNextRender(
      () => {
        this.host.nativeElement
          .querySelector<HTMLElement>(
            '[role="tabpanel"]:not([hidden]) :is(input,textarea,button)[aria-invalid="true"]:not(:disabled)',
          )
          ?.focus();
      },
      { injector: this.injector },
    );
  }
}
