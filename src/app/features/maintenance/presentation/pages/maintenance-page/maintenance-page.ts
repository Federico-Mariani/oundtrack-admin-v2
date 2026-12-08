import { DOCUMENT } from '@angular/common';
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
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { provideIcons } from '@ng-icons/core';
import {
  lucideHourglass,
  lucideLockKeyhole,
  lucideRefreshCw,
  lucideShieldCheck,
  lucideWrench,
} from '@ng-icons/lucide';
import { LocaleFormatService } from '@app/core/i18n/language/locale-format.service';
import { NotificationService } from '@app/core/notifications/notification.service';
import { RequestErrorCode } from '@shared/state/request/request-error';
import { PageHeader } from '@shared/ui/page-header/page-header';
import { PanelHeading } from '@shared/ui/panel-heading/panel-heading';
import { Button } from '@shared/ui/button/button';
import { ModalService } from '@shared/ui/modal/modal.service';
import { ModalSize } from '@shared/ui/modal/modal-options';
import { Shimmer } from '@shared/ui/shimmer/shimmer';
import { Reveal } from '@shared/ui/motion/reveal';
import { MaintenanceFacade } from '../../../application/state/facades/maintenance.facade';
import {
  MaintenancePhase,
  type MaintenanceSnapshot,
} from '../../../domain/models/maintenance.model';
import {
  MaintenanceConfirmation,
  MaintenanceIntent,
} from '../../components/maintenance-confirmation/maintenance-confirmation';

const MAINTENANCE_POLL_MS = 5_000;
const MAINTENANCE_IDLE_POLL_MS = 30_000;
const STATUS_ICON = {
  [MaintenancePhase.Open]: 'lucideShieldCheck',
  [MaintenancePhase.Draining]: 'lucideHourglass',
  [MaintenancePhase.Closed]: 'lucideLockKeyhole',
} as const;
const INTENT_BY_PHASE = {
  [MaintenancePhase.Open]: MaintenanceIntent.Schedule,
  [MaintenancePhase.Draining]: MaintenanceIntent.Cancel,
  [MaintenancePhase.Closed]: MaintenanceIntent.Reopen,
} as const;

@Component({
  selector: 'app-maintenance-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoDirective, PageHeader, PanelHeading, Button, Shimmer, Reveal],
  providers: [
    provideIcons({
      lucideHourglass,
      lucideLockKeyhole,
      lucideRefreshCw,
      lucideShieldCheck,
      lucideWrench,
    }),
  ],
  templateUrl: './maintenance-page.html',
})
export class MaintenancePage implements OnInit {
  protected readonly maintenance = inject(MaintenanceFacade);
  protected readonly format = inject(LocaleFormatService);
  private readonly modal = inject(ModalService);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly view = inject(ViewContainerRef);
  private readonly i18n = inject(TranslocoService);
  private readonly notifications = inject(NotificationService);
  private readonly document = inject(DOCUMENT);
  private readonly confirmation = signal(false);
  protected readonly phases = MaintenancePhase;
  protected readonly icons = STATUS_ICON;
  protected readonly intents = INTENT_BY_PHASE;
  protected readonly phase = computed(() => this.maintenance.data.snapshot()?.phase);
  protected readonly busy = computed(
    () =>
      this.maintenance.requests.read.isLoading() || this.maintenance.requests.update.isLoading(),
  );
  protected readonly conflict = computed(
    () => this.maintenance.requests.update.error()?.code === RequestErrorCode.Conflict,
  );
  protected readonly counts = computed(() => {
    const snapshot = this.maintenance.data.snapshot();
    if (
      !snapshot ||
      this.maintenance.requests.poll.isError() ||
      this.maintenance.requests.read.isError() ||
      snapshot.activeGames === null ||
      snapshot.activeMatches === null
    ) {
      return null;
    }
    return { games: snapshot.activeGames, matches: snapshot.activeMatches };
  });

  constructor() {
    effect(() => {
      if (!this.maintenance.requests.update.isSuccess()) return;
      untracked(() => {
        const phase = this.maintenance.data.snapshot()?.phase;
        if (phase) this.notify('feedback.published.' + phase);
      });
    });
    effect(() => {
      if (this.maintenance.requests.update.isError()) {
        untracked(() => {
          this.maintenance.actions.poll();
        });
      }
    });
    effect((onCleanup) => {
      const phase = this.phase();
      if (!phase) return;
      const window = this.document.defaultView;
      if (!window) return;
      const pollWhenVisible = () => {
        if (!this.document.hidden) this.maintenance.actions.poll();
      };
      const interval =
        phase === MaintenancePhase.Draining ? MAINTENANCE_POLL_MS : MAINTENANCE_IDLE_POLL_MS;
      const timer = window.setInterval(pollWhenVisible, interval);
      window.addEventListener('focus', pollWhenVisible);
      this.document.addEventListener('visibilitychange', pollWhenVisible);
      onCleanup(() => {
        window.clearInterval(timer);
        window.removeEventListener('focus', pollWhenVisible);
        this.document.removeEventListener('visibilitychange', pollWhenVisible);
      });
    });
  }

  ngOnInit(): void {
    this.maintenance.actions.read();
  }

  protected date(value: string): string {
    return this.format.timestamp(Date.parse(value));
  }

  protected changeState(): void {
    const current = this.maintenance.data.snapshot();
    if (
      !current ||
      this.busy() ||
      this.conflict() ||
      this.maintenance.requests.read.isError() ||
      this.maintenance.requests.poll.isError() ||
      this.confirmation()
    ) {
      return;
    }
    const intent = INTENT_BY_PHASE[current.phase];
    this.confirmation.set(true);
    const dialog = this.modal.open(MaintenanceConfirmation, intent, {
      viewContainerRef: this.view,
      size: ModalSize.Compact,
    });
    // Backdrop events originate outside this view but Spartan waits for an Angular render.
    dialog.closing$.subscribe(() => {
      this.changeDetector.markForCheck();
    });
    dialog.closed$.subscribe((accepted) => {
      this.confirmation.set(false);
      if (accepted === true) this.updateIfCurrent(current, intent);
    });
  }

  private updateIfCurrent(before: MaintenanceSnapshot, intent: MaintenanceIntent): void {
    const current = this.maintenance.data.snapshot();
    if (this.maintenance.requests.read.isError() || this.maintenance.requests.poll.isError()) {
      this.notifications.warning(this.i18n.translate('maintenance.editor.feedback.readFailed'));
      return;
    }
    if (current?.revision !== before.revision || current.phase !== before.phase) {
      this.notifications.warning(
        this.i18n.translate('maintenance.editor.feedback.changedWhileConfirming'),
      );
      return;
    }
    this.maintenance.actions.update({
      active: intent === MaintenanceIntent.Schedule,
      expectedRevision: before.revision,
    });
  }

  private notify(key: string): void {
    this.notifications.success(this.i18n.translate('maintenance.editor.' + key));
  }
}
