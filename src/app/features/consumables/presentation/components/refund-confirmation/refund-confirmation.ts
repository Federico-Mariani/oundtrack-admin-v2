import { ChangeDetectionStrategy, Component, effect, inject, untracked } from '@angular/core';
import { BrnDialogRef, injectBrnDialogContext } from '@spartan-ng/brain/dialog';
import { TranslocoDirective, TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { Button } from '@shared/ui/button/button';
import { ModalFrame } from '@shared/ui/modal/modal-frame';
import type { ModalContent } from '@shared/ui/modal/modal-content';
import { NotificationService } from '@app/core/notifications/notification.service';
import { RequestErrorCode } from '@shared/state/request/request-error';
import { ConsumablesFacade } from '../../../application/state/facades/consumables.facade';
import type { RefundPurchaseCommand } from '../../../application/commands/refund-purchase.command';
import { operationErrorKey } from '../../view-models/operation-error.view-model';
@Component({
  selector: 'app-refund-confirmation',
  imports: [TranslocoDirective, TranslocoPipe, ModalFrame, Button],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './refund-confirmation.html',
})
export class RefundConfirmation implements ModalContent<RefundPurchaseCommand, boolean> {
  readonly params = injectBrnDialogContext<{ params: RefundPurchaseCommand }>().params;
  readonly ref = inject<BrnDialogRef<boolean>>(BrnDialogRef);
  private readonly facade = inject(ConsumablesFacade);
  private readonly toast = inject(NotificationService);
  private readonly i18n = inject(TranslocoService);
  protected readonly request = this.facade.requests.refund;
  protected readonly codes = RequestErrorCode;
  protected readonly errorKey = operationErrorKey;
  constructor() {
    effect(() => {
      if (this.request.isSuccess())
        untracked(() => {
          this.toast.success(this.i18n.translate('consumables.operations.refunded'));
          this.ref.close(true);
        });
      else if (this.request.isError())
        untracked(() => {
          this.toast.error(this.i18n.translate('consumables.operations.refundFailed'));
        });
    });
  }
  protected confirm(): void {
    if (!this.request.isLoading() && !this.request.isSuccess())
      this.facade.actions.refundPurchase(this.params);
  }
}
