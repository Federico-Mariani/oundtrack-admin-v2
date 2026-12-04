import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  type ElementRef,
  inject,
  viewChild,
} from '@angular/core';
import { BrnDialogRef, injectBrnDialogContext } from '@spartan-ng/brain/dialog';
import { TranslocoDirective } from '@jsverse/transloco';
import { AuthFacade } from '@features/auth';
import { LocaleFormatService } from '@app/core/i18n/language/locale-format.service';
import { Button } from '@shared/ui/button/button';
import { DetailList } from '@shared/ui/detail-list/detail-list';
import { ModalFrame } from '@shared/ui/modal/modal-frame';
import type { ModalContent } from '@shared/ui/modal/modal-content';
import { RequestErrorCode } from '@shared/state/request/request-error';
import { UsersFacade } from '../../../application/state/facades/users.facade';
import type { RefundConfirmationData } from './refund-confirmation-data';

@Component({
  selector: 'app-user-refund-confirmation',
  imports: [TranslocoDirective, ModalFrame, Button, DetailList],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './refund-confirmation.html',
})
export class RefundConfirmation implements ModalContent<RefundConfirmationData, boolean> {
  readonly params = injectBrnDialogContext<{ params: RefundConfirmationData }>().params;
  readonly ref = inject<BrnDialogRef<boolean>>(BrnDialogRef);
  private readonly facade = inject(UsersFacade);
  private readonly auth = inject(AuthFacade);
  protected readonly format = inject(LocaleFormatService);
  protected readonly request = this.facade.requests.refund;
  protected readonly codes = RequestErrorCode;
  private readonly receiptHeading = viewChild<ElementRef<HTMLElement>>('receiptHeading');
  protected readonly receipt = computed(() => {
    const receipt = this.facade.data.receipt();
    return receipt?.originalOrderId?.toLowerCase() === this.params.command.orderId.toLowerCase()
      ? receipt
      : null;
  });
  protected readonly canConfirm = computed(
    () =>
      this.auth.data.user()?.id === this.params.command.actorId &&
      this.facade.data.profile()?.account.id === this.params.userId &&
      this.facade.requests.economy.isSuccess() &&
      this.facade.data.economy()?.reconciled === true &&
      this.request.error()?.code !== RequestErrorCode.Conflict,
  );
  constructor() {
    afterRenderEffect(() => {
      if (this.receipt()) this.receiptHeading()?.nativeElement.focus();
    });
  }

  protected confirm(): void {
    if (this.canConfirm() && !this.request.isLoading() && !this.request.isSuccess()) {
      this.facade.actions.refundPurchase(this.params.command);
    }
  }
}
