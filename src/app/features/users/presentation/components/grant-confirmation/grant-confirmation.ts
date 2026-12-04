import { ChangeDetectionStrategy, Component, effect, inject, untracked } from '@angular/core';
import { BrnDialogRef, injectBrnDialogContext } from '@spartan-ng/brain/dialog';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { NotificationService } from '@app/core/notifications/notification.service';
import { Button } from '@shared/ui/button/button';
import { ModalFrame } from '@shared/ui/modal/modal-frame';
import type { ModalContent } from '@shared/ui/modal/modal-content';
import { RequestErrorCode } from '@shared/state/request/request-error';
import type { GrantUsernameCommand } from '../../../application/commands/grant-username.command';
import { UsersFacade } from '../../../application/state/facades/users.facade';

interface GrantConfirmationParams extends GrantUsernameCommand {
  readonly label: string;
}

@Component({
  selector: 'app-username-grant-confirmation',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoDirective, Button, ModalFrame],
  template: `
    <app-modal-frame
      *transloco="let t; prefix: 'usersSupport.support.grant'"
      [title]="t('title')"
      [description]="t('description', { player: params.label })"
      [closeDisabled]="request.isLoading()"
      [dismissOnEscape]="true"
      [closeResult]="needsRefresh()"
    >
      @if (request.error(); as error) {
        <p role="alert" class="mb-4 text-sm text-destructive">
          {{
            t(
              error.code === errors.Conflict
                ? 'conflict'
                : error.code === errors.Validation
                  ? 'storage'
                  : 'failed'
            )
          }}
        </p>
      }
      <div class="grid gap-3">
        <app-button
          [text]="t('confirm')"
          [loading]="request.isLoading()"
          [disabled]="needsRefresh()"
          buttonClass="w-full h-11"
          (click)="confirm()"
        />
        <app-button
          variant="outline"
          [text]="t(needsRefresh() ? 'refresh' : 'cancel')"
          [disabled]="request.isLoading()"
          buttonClass="w-full h-11"
          (click)="ref.close(needsRefresh())"
        />
      </div>
    </app-modal-frame>
  `,
})
export class GrantConfirmation implements ModalContent<GrantConfirmationParams, boolean> {
  readonly params = injectBrnDialogContext<{ params: GrantConfirmationParams }>().params;
  readonly ref = inject<BrnDialogRef<boolean>>(BrnDialogRef);
  private readonly facade = inject(UsersFacade);
  private readonly i18n = inject(TranslocoService);
  private readonly toast = inject(NotificationService);
  protected readonly request = this.facade.requests.grant;
  protected readonly errors = RequestErrorCode;
  protected readonly needsRefresh = (): boolean =>
    this.request.error()?.code === RequestErrorCode.Conflict;
  constructor() {
    effect(() => {
      if (!this.request.isSuccess()) return;
      untracked(() => {
        const label = this.facade.data.grant()?.remainingCredits ? 'success' : 'alreadyUsed';
        this.toast.success(this.i18n.translate(`usersSupport.support.grant.${label}`));
        this.ref.close(true);
      });
    });
  }
  protected confirm(): void {
    if (this.request.isLoading() || this.request.isSuccess() || this.needsRefresh()) return;
    this.facade.actions.grant({ id: this.params.id, actorId: this.params.actorId });
  }
}
