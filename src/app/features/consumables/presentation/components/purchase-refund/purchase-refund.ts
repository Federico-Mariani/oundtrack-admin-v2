import { DetailList } from '@shared/ui/detail-list/detail-list';
import { FormPanel } from '@shared/ui/form-panel/form-panel';
import { FocusInvalidOnSubmit } from '@shared/ui/form-focus/focus-invalid-on-submit';
import { LocaleFormatService } from '@app/core/i18n/language/locale-format.service';
import {
  afterRenderEffect,
  type ElementRef,
  viewChild,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
  ViewContainerRef,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { form } from '@angular/forms/signals';
import { TranslocoDirective } from '@jsverse/transloco';
import { AuthFacade } from '@features/auth';
import { TextInput } from '@shared/ui/text-input/text-input';
import { Button } from '@shared/ui/button/button';
import { ModalService } from '@shared/ui/modal/modal.service';
import { ConsumablesFacade } from '../../../application/state/facades/consumables.facade';
import { economyIdentifier } from '../../forms/economy-identifier.form';
import { RefundConfirmation } from '../refund-confirmation/refund-confirmation';
@Component({
  selector: 'app-purchase-refund',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormPanel, DetailList, FocusInvalidOnSubmit, TranslocoDirective, TextInput, Button],
  templateUrl: './purchase-refund.html',
})
export class PurchaseRefund {
  protected readonly format = inject(LocaleFormatService);
  private readonly facade = inject(ConsumablesFacade);
  protected readonly auth = inject(AuthFacade);
  private readonly view = inject(ViewContainerRef);
  private readonly modal = inject(ModalService);
  protected readonly draft = signal({
    id: economyIdentifier(inject(ActivatedRoute).snapshot.queryParamMap.get('orderId') ?? '') ?? '',
  });
  protected readonly fields = form(this.draft);
  protected readonly id = computed(() => economyIdentifier(this.draft().id));
  protected readonly submitted = signal(false);
  protected readonly open = signal(false);
  private readonly receiptHeading = viewChild<ElementRef<HTMLElement>>('receiptHeading');
  protected readonly receipt = computed(() => {
    const receipt = this.facade.data.receipt();
    return receipt?.originalOrderId === this.id() ? receipt : null;
  });
  constructor() {
    afterRenderEffect(() => {
      if (!this.open()) this.receiptHeading()?.nativeElement.focus();
    });
    this.facade.actions.resetRefund();
    inject(DestroyRef).onDestroy(() => {
      this.facade.actions.resetRefund();
    });
  }
  protected review(e: Event): void {
    e.preventDefault();
    this.submitted.set(true);
    const orderId = this.id(),
      actorId = this.auth.data.user()?.id;
    if (!orderId || !actorId || this.open() || this.receipt()) return;
    this.facade.actions.resetRefund();
    this.open.set(true);
    this.modal
      .open(
        RefundConfirmation,
        { actorId, orderId },
        {
          viewContainerRef: this.view,
          disableClose: true,
          contentClass: 'w-[min(32rem,calc(100vw-2rem))] max-w-none p-6 sm:max-w-none sm:p-8',
        },
      )
      .closed$.subscribe(() => {
        this.open.set(false);
      });
  }
}
