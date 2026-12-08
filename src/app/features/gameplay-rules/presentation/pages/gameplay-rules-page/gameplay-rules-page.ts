import {
  ChangeDetectionStrategy,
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
import { map, type Observable } from 'rxjs';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { provideIcons } from '@ng-icons/core';
import { lucideRefreshCw, lucideSlidersHorizontal, lucideUpload } from '@ng-icons/lucide';
import { LocaleFormatService } from '@app/core/i18n/language/locale-format.service';
import { NotificationService } from '@app/core/notifications/notification.service';
import { RequestErrorCode } from '@shared/state/request/request-error';
import { PageHeader } from '@shared/ui/page-header/page-header';
import { Button } from '@shared/ui/button/button';
import { ModalService } from '@shared/ui/modal/modal.service';
import { ModalSize } from '@shared/ui/modal/modal-options';
import { Shimmer } from '@shared/ui/shimmer/shimmer';
import { Reveal } from '@shared/ui/motion/reveal';
import { FocusInvalidOnSubmit } from '@shared/ui/form-focus/focus-invalid-on-submit';
import { GameplayRulesFacade } from '../../../application/state/facades/gameplay-rules.facade';
import { GAMEPLAY_RULE_LIMITS } from '../../../domain/models/gameplay-rule-limits.model';
import { RoundScoringEditor } from '../../components/round-scoring-editor/round-scoring-editor';
import { ExperienceEditor } from '../../components/experience-editor/experience-editor';
import {
  RulesConfirmation,
  RulesConfirmationKind,
} from '../../components/rules-confirmation/rules-confirmation';
import {
  createGameplayRulesDraft,
  sameGameplayRulesDraft,
  type GameplayRulesDraft,
} from '../../forms/gameplay-rules-draft.form';
import { assessGameplayRules } from '../../forms/gameplay-rules-validation.form';
import { rebaseGameplayRulesDraft } from '../../forms/rebase-gameplay-rules-draft.form';

@Component({
  selector: 'app-gameplay-rules-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    TranslocoDirective,
    PageHeader,
    Button,
    Shimmer,
    Reveal,
    RoundScoringEditor,
    ExperienceEditor,
    FocusInvalidOnSubmit,
  ],
  providers: [provideIcons({ lucideRefreshCw, lucideSlidersHorizontal, lucideUpload })],
  templateUrl: './gameplay-rules-page.html',
  host: { '(window:beforeunload)': 'preventDraftLoss($event)' },
})
export class GameplayRulesPage implements OnInit {
  protected readonly rules = inject(GameplayRulesFacade);
  protected readonly format = inject(LocaleFormatService);
  private readonly modal = inject(ModalService);
  private readonly view = inject(ViewContainerRef);
  private readonly i18n = inject(TranslocoService);
  private readonly notifications = inject(NotificationService);
  private readonly draft = signal(createGameplayRulesDraft());
  private readonly submitted = signal(false);
  private readonly confirmation = signal(false);
  protected readonly overlapCount = signal(0);
  private rebaseFrom: GameplayRulesDraft | null = null;
  private readonly assessment = computed(() => assessGameplayRules(this.draft()));
  private nextTierId = 0;
  protected readonly fields = form(this.draft);
  protected readonly dirty = computed(
    () =>
      !sameGameplayRulesDraft(
        this.draft(),
        createGameplayRulesDraft(this.rules.data.snapshot() ?? undefined),
      ),
  );
  protected readonly busy = computed(
    () => this.rules.requests.read.isLoading() || this.rules.requests.publish.isLoading(),
  );
  protected readonly conflict = computed(
    () => this.rules.requests.publish.error()?.code === RequestErrorCode.Conflict,
  );
  protected readonly messages = (field: string): ReadonlyArray<string> => {
    const issue = this.assessment().errors[field];
    if (!this.submitted() || !issue) return [];
    return [
      this.i18n.translate('gameplayRules.editor.validation.' + issue, {
        reward: GAMEPLAY_RULE_LIMITS.reward,
        elapsedSeconds: GAMEPLAY_RULE_LIMITS.elapsedSeconds,
        limit: GAMEPLAY_RULE_LIMITS.tiers,
      }),
    ];
  };

  constructor() {
    effect(() => {
      const current = this.rules.data.snapshot();
      if (current)
        untracked(() => {
          this.restoreOrRebase();
        });
    });
    effect(() => {
      if (this.rules.requests.publish.isSuccess()) {
        untracked(() => {
          this.notifications.success(this.i18n.translate('gameplayRules.editor.feedback.saved'));
        });
      }
    });
  }

  ngOnInit(): void {
    this.rules.actions.read();
  }

  canLeave(): boolean | Observable<boolean> {
    if (this.rules.requests.publish.isLoading() || this.confirmation()) return false;
    if (!this.dirty()) return true;
    return this.openConfirmation(RulesConfirmationKind.Leave).pipe(
      map((confirmed) => confirmed === true),
    );
  }

  protected preventDraftLoss(event: BeforeUnloadEvent): void {
    if (this.dirty() || this.rules.requests.publish.isLoading()) event.preventDefault();
  }

  protected reload(): void {
    if (this.busy()) return;
    if (this.conflict()) {
      this.rebaseDraft();
      return;
    }
    if (this.dirty())
      this.confirm(RulesConfirmationKind.Reload, () => {
        this.rules.actions.read();
      });
    else this.rules.actions.read();
  }

  protected rebaseDraft(): void {
    const snapshot = this.rules.data.snapshot();
    if (!snapshot || this.busy() || !this.conflict()) return;
    this.rebaseFrom = createGameplayRulesDraft(snapshot);
    this.rules.actions.read();
  }

  protected confirmOverlap(): void {
    this.confirm(RulesConfirmationKind.KeepLocal, () => {
      this.overlapCount.set(0);
    });
  }

  protected reset(): void {
    if (!this.busy() && this.dirty())
      this.confirm(RulesConfirmationKind.Reset, () => {
        this.restore();
      });
  }

  protected publish(): void {
    if (this.busy() || this.conflict() || this.overlapCount() > 0 || !this.dirty()) return;
    this.submitted.set(true);
    const snapshot = this.rules.data.snapshot();
    const validated = this.assessment().rules;
    if (snapshot && validated) {
      this.confirm(RulesConfirmationKind.Publish, () => {
        this.rules.actions.publish({ ...validated, expectedRevision: snapshot.revision });
      });
    }
  }

  protected addTier(): void {
    if (this.busy() || this.draft().tiers.length >= GAMEPLAY_RULE_LIMITS.tiers) return;
    const id = this.nextTierId++;
    this.draft.update((draft) => ({
      ...draft,
      tiers: [...draft.tiers, { id, maxElapsedSeconds: '', bonus: '' }],
    }));
  }

  protected removeTier(id: number): void {
    if (!this.busy()) {
      this.draft.update((draft) => ({
        ...draft,
        tiers: draft.tiers.filter((tier) => tier.id !== id),
      }));
    }
  }

  protected date(value: string): string {
    return this.format.timestamp(Date.parse(value));
  }

  private restoreOrRebase(): void {
    const original = this.rebaseFrom;
    if (!original) {
      this.restore();
      return;
    }
    const snapshot = this.rules.data.snapshot();
    if (!snapshot) return;
    this.rebaseFrom = null;
    const result = rebaseGameplayRulesDraft(
      original,
      this.draft(),
      createGameplayRulesDraft(snapshot),
    );
    this.resetFields(result.draft);
    this.overlapCount.set(result.overlapCount);
    this.notifications.success(this.i18n.translate('gameplayRules.editor.feedback.rebased'));
  }

  private restore(): void {
    const snapshot = this.rules.data.snapshot();
    if (!snapshot) return;
    this.rebaseFrom = null;
    this.overlapCount.set(0);
    this.resetFields(createGameplayRulesDraft(snapshot));
  }

  private resetFields(draft: GameplayRulesDraft): void {
    this.fields().reset(draft);
    this.nextTierId = Math.max(-1, ...draft.tiers.map((tier) => tier.id)) + 1;
    this.submitted.set(false);
  }

  private confirm(kind: RulesConfirmationKind, accepted: () => void): void {
    if (this.confirmation()) return;
    this.openConfirmation(kind).subscribe((confirmed) => {
      if (confirmed) accepted();
    });
  }

  private openConfirmation(kind: RulesConfirmationKind): Observable<boolean | undefined> {
    this.confirmation.set(true);
    const ref = this.modal.open(RulesConfirmation, kind, {
      viewContainerRef: this.view,
      size: ModalSize.Compact,
    });
    ref.closed$.subscribe(() => {
      this.confirmation.set(false);
    });
    return ref.closed$;
  }
}
