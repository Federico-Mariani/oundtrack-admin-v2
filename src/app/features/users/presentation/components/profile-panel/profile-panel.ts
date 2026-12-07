import { ModalSize } from '@shared/ui/modal/modal-options';
import { PanelHeading } from '@shared/ui/panel-heading/panel-heading';
import { EmailVerificationBadge } from '../email-verification-badge/email-verification-badge';
import { UsernameEventCard } from '../username-event-card/username-event-card';
import { Clipboard } from '@angular/cdk/clipboard';
import {
  ChangeDetectionStrategy,
  Component,
  ViewContainerRef,
  inject,
  input,
  output,
} from '@angular/core';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideAtSign,
  lucideCopy,
  lucideCalendarDays,
  lucideFingerprint,
  lucideIdCard,
  lucideMail,
  lucideUserRound,
} from '@ng-icons/lucide';
import { AuthFacade } from '@features/auth';
import { LocaleFormatService } from '@app/core/i18n/language/locale-format.service';
import { NotificationService } from '@app/core/notifications/notification.service';
import { ModalService } from '@shared/ui/modal/modal.service';
import { Button } from '@shared/ui/button/button';
import type { PlayerProfile } from '../../../domain/models/player-profile.model';
import { UsersFacade } from '../../../application/state/facades/users.facade';
import { PlayerLivesPanel } from '../player-lives-panel/player-lives-panel';
import { ModerationPanel } from '../moderation-panel/moderation-panel';
import { GrantConfirmation } from '../grant-confirmation/grant-confirmation';

@Component({
  selector: 'app-user-profile-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    PanelHeading,
    EmailVerificationBadge,
    UsernameEventCard,
    NgIcon,
    Button,
    TranslocoDirective,
    ModerationPanel,
    PlayerLivesPanel,
  ],
  providers: [
    provideIcons({
      lucideAtSign,
      lucideCopy,
      lucideCalendarDays,
      lucideFingerprint,
      lucideIdCard,
      lucideMail,
      lucideUserRound,
    }),
  ],
  templateUrl: './profile-panel.html',
})
export class ProfilePanel {
  private readonly clipboard = inject(Clipboard);
  private readonly toast = inject(NotificationService);
  private readonly i18n = inject(TranslocoService);
  private readonly auth = inject(AuthFacade);
  private readonly modals = inject(ModalService);
  private readonly container = inject(ViewContainerRef);
  private readonly facade = inject(UsersFacade);
  private dialogOpen = false;
  protected readonly format = inject(LocaleFormatService);
  readonly profile = input.required<PlayerProfile>();
  readonly refresh = output();

  protected copy(id: string): void {
    const message = this.clipboard.copy(id) ? 'copied' : 'copyFailed';
    const translation = this.i18n.translate(`usersSupport.support.profile.${message}`);
    if (message === 'copied') this.toast.success(translation);
    else this.toast.error(translation);
  }

  protected reviewGrant(): void {
    const actorId = this.auth.data.user()?.id;
    const player = this.profile().account;
    if (!actorId || player.usernameChangeCredits || !player.fullUsername || this.dialogOpen) return;
    this.facade.actions.resetGrant();
    this.dialogOpen = true;
    this.modals
      .open(
        GrantConfirmation,
        { id: player.id, actorId, label: player.fullUsername },
        {
          viewContainerRef: this.container,
          disableClose: true,
          size: ModalSize.Compact,
        },
      )
      .closed$.subscribe((refresh) => {
        this.dialogOpen = false;
        this.facade.actions.resetGrant();
        if (refresh) this.refresh.emit();
      });
  }
}
