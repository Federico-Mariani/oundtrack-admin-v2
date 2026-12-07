import { ModalSize } from '@shared/ui/modal/modal-options';
import { PanelHeading } from '@shared/ui/panel-heading/panel-heading';
import { HistoryTone } from '../user-history-card/history-tone';
import { UserHistoryCard } from '../user-history-card/user-history-card';
import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ViewContainerRef,
  effect,
  inject,
  input,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslocoDirective } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideShieldCheck, lucideShieldOff, lucideShield } from '@ng-icons/lucide';
import { LocaleFormatService } from '@app/core/i18n/language/locale-format.service';
import { Button } from '@shared/ui/button/button';
import { ModalService } from '@shared/ui/modal/modal.service';
import type { PlayerAccount } from '../../../domain/models/player-account.model';
import { UsersFacade } from '../../../application/state/facades/users.facade';
import { UserSectionState } from '../section-state/section-state';
import { ModerationConfirmation } from '../moderation-confirmation/moderation-confirmation';

@Component({
  selector: 'app-user-moderation-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PanelHeading, UserHistoryCard, NgIcon, Button, TranslocoDirective, UserSectionState],
  host: { class: 'block min-w-0' },
  providers: [provideIcons({ lucideShieldCheck, lucideShieldOff, lucideShield })],
  templateUrl: './moderation-panel.html',
})
export class ModerationPanel {
  private readonly facade = inject(UsersFacade);
  private readonly container = inject(ViewContainerRef);
  private readonly modal = inject(ModalService);
  private readonly destroyRef = inject(DestroyRef);
  private dialogOpen = false;
  private readonly statusHeading = viewChild<PanelHeading>('statusHeading');
  private readonly focusStatus = signal(false);
  private before: string | undefined;
  readonly player = input.required<PlayerAccount>();
  private readonly playerId = computed(() => this.player().id);
  protected readonly historyTone = HistoryTone;
  protected readonly format = inject(LocaleFormatService);
  protected readonly data = this.facade.data.moderation;
  protected readonly request = this.facade.requests.moderation;

  constructor() {
    afterRenderEffect(() => {
      if (!this.focusStatus() || this.request.isLoading()) return;
      this.statusHeading()?.focus();
      this.focusStatus.set(false);
    });
    effect((onCleanup) => {
      const id = this.playerId();
      untracked(() => {
        this.fetch(id);
      });
      onCleanup(() => {
        this.facade.actions.resetModeration();
        this.facade.actions.resetSetModeration();
      });
    });
  }

  protected refresh(): void {
    this.fetch(this.player().id);
  }

  protected loadMore(): void {
    const next = this.data()?.nextCursor;
    if (next && !this.request.isLoading()) this.fetch(this.player().id, next);
  }

  protected retry(): void {
    this.fetch(this.player().id, this.before);
  }

  protected confirmChange(): void {
    const review = this.data();
    const player = this.player();
    if (!review?.canModerate || !this.request.isSuccess() || this.dialogOpen) return;

    this.facade.actions.resetSetModeration();
    this.dialogOpen = true;
    this.modal
      .open(
        ModerationConfirmation,
        {
          id: player.id,
          player: player.fullUsername ?? player.email,
          blocked: !review.blocked,
          expectedRevision: review.revision,
        },
        {
          viewContainerRef: this.container,
          disableClose: true,
          size: ModalSize.Compact,
        },
      )
      .closed$.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((refresh) => {
        this.dialogOpen = false;
        this.facade.actions.resetSetModeration();
        if (refresh && this.playerId() === player.id) {
          this.focusStatus.set(true);
          this.fetch(player.id);
        }
      });
  }

  private fetch(id: string, before?: string): void {
    this.before = before;
    this.facade.actions.moderation({ id, before });
  }
}
