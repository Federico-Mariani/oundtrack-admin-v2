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
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { provideIcons } from '@ng-icons/core';
import {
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
import { MaintenanceConfirmation } from '../../components/maintenance-confirmation/maintenance-confirmation';

@Component({
  selector: 'app-maintenance-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoDirective, PageHeader, PanelHeading, Button, Shimmer, Reveal],
  providers: [
    provideIcons({ lucideLockKeyhole, lucideRefreshCw, lucideShieldCheck, lucideWrench }),
  ],
  templateUrl: './maintenance-page.html',
})
export class MaintenancePage implements OnInit {
  protected readonly maintenance = inject(MaintenanceFacade);
  private readonly format = inject(LocaleFormatService);
  private readonly modal = inject(ModalService);
  private readonly view = inject(ViewContainerRef);
  private readonly i18n = inject(TranslocoService);
  private readonly notifications = inject(NotificationService);
  private readonly confirmation = signal(false);
  protected readonly busy = computed(
    () =>
      this.maintenance.requests.read.isLoading() || this.maintenance.requests.update.isLoading(),
  );
  protected readonly conflict = computed(
    () => this.maintenance.requests.update.error()?.code === RequestErrorCode.Conflict,
  );

  constructor() {
    effect(() => {
      if (this.maintenance.requests.update.isSuccess()) {
        const active = this.maintenance.data.snapshot()?.active;
        untracked(() => {
          this.notifications.success(
            this.i18n.translate(
              active
                ? 'maintenance.editor.feedback.enabled'
                : 'maintenance.editor.feedback.disabled',
            ),
          );
        });
      }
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
      this.confirmation()
    )
      return;
    this.confirmation.set(true);
    this.modal
      .open(MaintenanceConfirmation, !current.active, {
        viewContainerRef: this.view,
        size: ModalSize.Compact,
      })
      .closed$.subscribe((accepted) => {
        this.confirmation.set(false);
        if (accepted)
          this.maintenance.actions.update({
            active: !current.active,
            expectedRevision: current.revision,
          });
      });
  }
}
