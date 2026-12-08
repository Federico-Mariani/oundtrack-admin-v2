import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ViewContainerRef,
  computed,
  effect,
  inject,
  signal,
  untracked,
  type OnInit,
} from '@angular/core';
import { form } from '@angular/forms/signals';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { provideIcons } from '@ng-icons/core';
import {
  lucideGamepad2,
  lucidePlus,
  lucideRefreshCw,
  lucideSave,
  lucideSettings2,
} from '@ng-icons/lucide';
import { finalize, map, type Observable } from 'rxjs';
import { NotificationService } from '@app/core/notifications/notification.service';
import { RequestErrorCode } from '@shared/state/request/request-error';
import { Button } from '@shared/ui/button/button';
import { FocusInvalidOnSubmit } from '@shared/ui/form-focus/focus-invalid-on-submit';
import { FormSection } from '@shared/ui/form-section/form-section';
import { ModalSize } from '@shared/ui/modal/modal-options';
import { ModalService } from '@shared/ui/modal/modal.service';
import { Reveal } from '@shared/ui/motion/reveal';
import { NumberInput } from '@shared/ui/number-input/number-input';
import { PageHeader } from '@shared/ui/page-header/page-header';
import { PanelHeading } from '@shared/ui/panel-heading/panel-heading';
import { Select } from '@shared/ui/select/select';
import { Shimmer } from '@shared/ui/shimmer/shimmer';
import { GameModesFacade } from '../../../application/state/facades/game-modes.facade';
import {
  GAME_MODE_EDITABLE_FIELDS,
  GAME_MODE_LIMITS,
  type GameMode,
  type GameModeField,
} from '../../../domain/models/game-modes.model';
import { GameModeCreate } from '../../components/game-mode-create/game-mode-create';
import {
  GameModeConfirmation,
  GameModeConfirmationKind,
} from '../../components/game-mode-confirmation/game-mode-confirmation';
import {
  assessGameMode,
  createGameModeDraft,
  gameModeUpdateSettings,
  rebaseGameModeDraft,
  sameGameModeDraft,
} from '../../forms/game-mode-draft.form';

import { GameModeContentEditor } from '../../components/game-mode-content-editor/game-mode-content-editor';
import {
  assessGameModeContent,
  createGameModeContentDraft,
  sameModeContent,
} from '../../forms/game-mode-content.form';
import { rebaseGameModeContent } from '../../forms/rebase-game-mode-content.form';
import {
  GAME_MODE_CONTENT_IMAGES_PROVIDERS,
  GameModeContentImages,
} from '../../services/game-mode-content-images.service';

@Component({
  selector: 'app-game-modes-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    TranslocoDirective,
    Button,
    FormSection,
    GameModeContentEditor,
    FocusInvalidOnSubmit,
    Reveal,
    NumberInput,
    PageHeader,
    PanelHeading,
    Select,
    Shimmer,
  ],
  providers: [
    provideIcons({ lucideGamepad2, lucidePlus, lucideRefreshCw, lucideSave, lucideSettings2 }),
    ...GAME_MODE_CONTENT_IMAGES_PROVIDERS,
  ],
  templateUrl: './game-modes-page.html',
  host: { '(window:beforeunload)': 'preventDraftLoss($event)' },
})
export class GameModesPage implements OnInit {
  protected readonly modes = inject(GameModesFacade);
  private readonly modal = inject(ModalService);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly view = inject(ViewContainerRef);
  private readonly i18n = inject(TranslocoService);
  private readonly notifications = inject(NotificationService);
  private readonly draft = signal(createGameModeDraft());
  protected readonly submitted = signal(false);
  protected readonly submitAttempt = signal(0);
  protected readonly content = signal(createGameModeContentDraft());
  protected readonly images = inject(GameModeContentImages);
  protected readonly contentOverlap = signal<ReadonlyArray<string>>([]);
  private readonly confirmation = signal(false);
  private readonly createOpen = signal(false);
  protected readonly similarityCleared = computed(() => this.draft().percentageOfSimilarity === '');
  protected readonly active = signal<GameMode | undefined>(undefined);
  protected readonly selection = signal<string | undefined>(undefined);
  protected readonly overlap = signal<ReadonlyArray<GameModeField>>([]);
  protected readonly fields = form(this.draft);
  protected readonly settingKeys = GAME_MODE_EDITABLE_FIELDS;
  protected readonly limits = GAME_MODE_LIMITS;
  protected readonly choices = computed(
    () => this.modes.data.snapshot()?.map(({ id, title }) => ({ value: id, label: title })) ?? [],
  );
  protected readonly busy = computed(
    () =>
      this.modes.requests.read.isLoading() ||
      this.modes.requests.save.isLoading() ||
      this.createOpen(),
  );
  protected readonly createDisabled = computed(
    () => this.busy() || this.confirmation() || !this.modes.data.snapshot(),
  );
  protected readonly conflict = computed(
    () => this.modes.requests.save.error()?.code === RequestErrorCode.Conflict,
  );
  protected readonly requiresReload = computed(() => {
    const code = this.modes.requests.save.error()?.code;
    return (
      code === RequestErrorCode.Conflict ||
      code === RequestErrorCode.Network ||
      code === RequestErrorCode.Server ||
      code === RequestErrorCode.Unknown
    );
  });
  protected readonly missing = computed(() => {
    const active = this.active();
    return !!active && !this.choices().some(({ value }) => value === active.id);
  });
  private readonly assessment = computed(() => assessGameMode(this.draft()));
  protected readonly needsLegacyCorrection = computed(() => {
    const mode = this.active();
    return !!mode && assessGameMode(createGameModeDraft(mode)).invalid.length > 0;
  });
  protected readonly dirty = computed(
    () =>
      !sameGameModeDraft(this.draft(), createGameModeDraft(this.active())) ||
      !sameModeContent(this.content(), createGameModeContentDraft(this.active()?.info)) ||
      this.images.dirty(),
  );

  constructor() {
    effect(() => {
      const modes = this.modes.data.snapshot();
      if (modes)
        untracked(() => {
          this.applySnapshot(modes);
        });
    });
    effect(() => {
      if (this.modes.requests.save.isSuccess())
        untracked(() => {
          this.notifications.success(this.i18n.translate('gameModes.editor.feedback.saved'));
        });
    });
  }

  ngOnInit(): void {
    this.modes.actions.read();
  }

  canLeave(): boolean | Observable<boolean> {
    if (this.modes.requests.save.isLoading() || this.confirmation() || this.createOpen())
      return false;
    return this.dirty() ? this.openConfirmation(GameModeConfirmationKind.Discard) : true;
  }

  protected preventDraftLoss(event: BeforeUnloadEvent): void {
    if (this.dirty() || this.modes.requests.save.isLoading() || this.createOpen())
      event.preventDefault();
  }

  protected messages(field: GameModeField): ReadonlyArray<string> {
    return (this.submitted() || this.needsLegacyCorrection()) &&
      this.assessment().invalid.includes(field)
      ? [this.i18n.translate('gameModes.editor.validation.range', GAME_MODE_LIMITS[field])]
      : [];
  }

  protected selectMode(id: string): void {
    const mode = this.modes.data.snapshot()?.find((candidate) => candidate.id === id);
    if (!mode || mode.id === this.active()?.id || this.busy() || this.confirmation()) return;
    const switchMode = (): void => {
      this.modes.actions.clearSaveError();
      this.select(mode);
    };
    if (!this.dirty()) {
      switchMode();
      return;
    }
    // Spartan updates its selected value optimistically; restore the controlled value on cancel.
    this.selection.set(id);
    this.openConfirmation(GameModeConfirmationKind.Discard).subscribe((confirmed) => {
      if (confirmed) switchMode();
      else this.selection.set(this.active()?.id);
    });
  }

  protected openCreate(): void {
    if (this.createDisabled()) return;
    this.modes.actions.clearCreate();
    if (this.modes.requests.save.isSuccess()) this.modes.actions.clearSaveError();
    this.createOpen.set(true);
    const dialog = this.modal.open(GameModeCreate, undefined, {
      viewContainerRef: this.view,
      size: ModalSize.Form,
      disableClose: true,
    });
    dialog.closing$.subscribe(() => {
      this.changeDetector.markForCheck();
    });
    dialog.closed$.subscribe((newMode) => {
      const attempted = this.modes.requests.create.isError();
      this.createOpen.set(false);
      if (newMode) {
        this.notifications.success(this.i18n.translate('gameModes.editor.create.saved'));
        if (!this.dirty()) this.select(newMode);
      }
      this.modes.actions.clearCreate();
      // POST does not compare the cached revision: refresh instead of importing it to other modes.
      if (newMode || attempted) this.modes.actions.read();
    });
  }

  protected toggleLegacySimilarity(): void {
    const value = this.active()?.percentageOfSimilarity;
    if (value === null || value === undefined || this.busy()) return;
    this.fields.percentageOfSimilarity().value.set(this.similarityCleared() ? String(value) : '');
  }

  protected reload(): void {
    if (!this.busy()) this.modes.actions.read();
  }

  protected reset(): void {
    if (!this.busy() && this.dirty()) {
      this.confirm(GameModeConfirmationKind.Discard, () => {
        this.select(this.missing() ? this.modes.data.snapshot()?.at(0) : this.active());
      });
    }
  }

  protected save(): void {
    if (
      this.busy() ||
      this.requiresReload() ||
      this.missing() ||
      this.overlap().length ||
      this.contentOverlap().length ||
      this.images.checking() ||
      this.images.invalid() ||
      !this.dirty()
    )
      return;
    this.submitted.set(true);
    this.submitAttempt.update((attempt) => attempt + 1);
    const mode = this.active();
    const settings = this.assessment().settings;
    const localized = assessGameModeContent(this.content(), this.images.keys(), mode?.info ?? []);
    if (mode && settings && !localized.needsLocale && !Object.keys(localized.issues).length)
      this.confirm(GameModeConfirmationKind.Save, () => {
        this.modes.actions.save({
          id: mode.id,
          expectedRevision: mode.revision,
          settings: gameModeUpdateSettings(mode, settings),
          ...(localized.commands.length ? { info: localized.commands } : {}),
        });
      });
  }

  protected keepLocal(): void {
    this.overlap.set([]);
    this.contentOverlap.set([]);
  }

  protected contentOverlapLabel(entry: string): string {
    const [language, field] = entry.split('|');
    const locale = this.i18n.translate('gameModes.editor.content.languages.' + language);
    return locale + ': ' + this.i18n.translate('gameModes.editor.content.overlap.' + field);
  }

  private applySnapshot(modes: ReadonlyArray<GameMode>): void {
    const previous = this.active();
    if (!previous) {
      this.select(modes.at(0));
      return;
    }
    const current = modes.find(({ id }) => id === previous.id);
    if (!current) {
      if (!this.dirty()) this.select(modes.at(0));
      return;
    }
    if (current === previous) return;
    if (!this.dirty() || this.modes.requests.save.isSuccess()) {
      this.select(current);
      return;
    }
    // A canceled/failed write may already have reached the server; identical fields resolve cleanly.
    const rebase = rebaseGameModeDraft(
      createGameModeDraft(previous),
      this.draft(),
      createGameModeDraft(current),
    );
    const content = rebaseGameModeContent(
      previous.info,
      this.content(),
      current.info,
      this.images.keys(),
    );
    this.active.set(current);
    this.fields().reset(rebase.draft);
    this.content.set(content.draft);
    this.contentOverlap.update((entries) => [...new Set([...entries, ...content.overlap])]);
    const unresolved = this.overlap().filter(
      (field) => rebase.draft[field] !== String(current[field] ?? ''),
    );
    this.overlap.set([...new Set([...unresolved, ...rebase.overlap])]);
  }

  private select(mode?: GameMode): void {
    this.active.set(mode);
    this.selection.set(mode?.id);
    this.fields().reset(createGameModeDraft(mode));
    this.content.set(createGameModeContentDraft(mode?.info));
    this.images.reset();
    this.submitted.set(false);
    this.overlap.set([]);
    this.contentOverlap.set([]);
  }

  private confirm(kind: GameModeConfirmationKind, accepted: () => void): void {
    if (this.confirmation()) return;
    this.openConfirmation(kind).subscribe((confirmed) => {
      if (confirmed) accepted();
    });
  }

  private openConfirmation(kind: GameModeConfirmationKind): Observable<boolean> {
    this.confirmation.set(true);
    const dialog = this.modal.open(GameModeConfirmation, kind, {
      viewContainerRef: this.view,
      size: ModalSize.Compact,
    });
    // Backdrop events are outside this view; Spartan waits for an Angular render to close.
    dialog.closing$.subscribe(() => {
      this.changeDetector.markForCheck();
    });
    return dialog.closed$.pipe(
      map((confirmed) => confirmed === true),
      finalize(() => {
        this.confirmation.set(false);
      }),
    );
  }
}
