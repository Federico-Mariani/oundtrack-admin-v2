import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { HlmTextarea } from '@spartan-ng/helm/textarea';
import { BrnDialogRef, injectBrnDialogContext } from '@spartan-ng/brain/dialog';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { NotificationService } from '@app/core/notifications/notification.service';
import { Button } from '@shared/ui/button/button';
import { ModalFrame } from '@shared/ui/modal/modal-frame';
import type { ModalContent } from '@shared/ui/modal/modal-content';
import { RequestErrorCode } from '@shared/state/request/request-error';
import type { SetPlayerModerationCommand } from '../../../application/commands/set-player-moderation.command';
import { UsersFacade } from '../../../application/state/facades/users.facade';

interface ModerationConfirmationParams {
  readonly id: string;
  readonly player: string;
  readonly blocked: boolean;
  readonly expectedRevision: string | null;
}

@Component({
  selector: 'app-moderation-confirmation',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoDirective, Button, ModalFrame, HlmTextarea],
  templateUrl: './moderation-confirmation.html',
})
export class ModerationConfirmation implements ModalContent<ModerationConfirmationParams, boolean> {
  readonly params = injectBrnDialogContext<{ params: ModerationConfirmationParams }>().params;
  readonly ref = inject<BrnDialogRef<boolean>>(BrnDialogRef);
  private readonly facade = inject(UsersFacade);
  private readonly notifications = inject(NotificationService);
  private readonly i18n = inject(TranslocoService);
  private readonly command = signal<SetPlayerModerationCommand | null>(null);
  protected readonly reason = signal('');
  protected readonly invalidKey = signal(false);
  protected readonly attempted = computed(() => this.command() !== null);
  protected readonly request = this.facade.requests.setModeration;
  protected readonly outcome = computed(() => {
    const code = this.request.error()?.code;
    if (code === RequestErrorCode.Conflict) return 'stale';
    if (code === RequestErrorCode.Forbidden || code === RequestErrorCode.NotFound)
      return 'unavailable';
    return 'failed';
  });
  protected readonly mustRefresh = computed(
    () => this.request.isError() && this.outcome() !== 'failed',
  );

  constructor() {
    effect(() => {
      if (!this.request.isSuccess()) return;
      untracked(() => {
        this.notifications.success(this.i18n.translate('usersSupport.support.moderation.saved'));
        this.ref.close(true);
      });
    });
  }

  protected confirm(event: Event): void {
    event.preventDefault();
    if (this.request.isLoading() || this.request.isSuccess() || this.mustRefresh()) return;
    let command = this.command();

    if (!command) {
      const reason = this.reason().trim();
      if (reason.length < 3 || reason.length > 250) return;
      try {
        command = {
          id: this.params.id,
          operationId: crypto.randomUUID(),
          blocked: this.params.blocked,
          reason,
          expectedRevision: this.params.expectedRevision,
        };
      } catch {
        this.invalidKey.set(true);
        return;
      }
      this.command.set(command);
    }

    this.facade.actions.setModeration(command);
  }
}
