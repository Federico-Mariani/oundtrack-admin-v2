import { DetailList } from '@shared/ui/detail-list/detail-list';
import { FormPanel } from '@shared/ui/form-panel/form-panel';
import { FocusInvalidOnSubmit } from '@shared/ui/form-focus/focus-invalid-on-submit';
import { LocaleFormatService } from '@app/core/i18n/language/locale-format.service';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { form } from '@angular/forms/signals';
import { TranslocoDirective, TranslocoPipe } from '@jsverse/transloco';
import { TextInput } from '@shared/ui/text-input/text-input';
import { Button } from '@shared/ui/button/button';
import { ConsumablesFacade } from '../../../application/state/facades/consumables.facade';
import { economyIdentifier } from '../../forms/economy-identifier.form';
import { operationErrorKey } from '../../view-models/operation-error.view-model';
@Component({
  selector: 'app-wallet-reconciliation',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormPanel,
    DetailList,
    FocusInvalidOnSubmit,
    TranslocoDirective,
    TranslocoPipe,
    TextInput,
    Button,
  ],
  templateUrl: './wallet-reconciliation.html',
})
export class WalletReconciliationPanel {
  protected readonly format = inject(LocaleFormatService);
  private readonly facade = inject(ConsumablesFacade);
  protected readonly request = this.facade.requests.reconcile;
  protected readonly audit = this.facade.data.audit;
  protected readonly draft = signal({ id: '' });
  protected readonly fields = form(this.draft);
  protected readonly id = computed(() => economyIdentifier(this.draft().id));
  protected readonly submitted = signal(false);
  protected readonly requestedId = signal<string | null>(null);
  protected readonly errorKey = operationErrorKey;
  constructor() {
    this.facade.actions.resetAudit();
    inject(DestroyRef).onDestroy(() => {
      this.facade.actions.resetAudit();
    });
  }
  protected verify(e: Event): void {
    e.preventDefault();
    this.submitted.set(true);
    const id = this.id();
    if (!id) return;
    this.requestedId.set(id);
    this.facade.actions.reconcileWallet(id);
  }
}
