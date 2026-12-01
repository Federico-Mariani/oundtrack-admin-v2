import { PageHeader } from '@shared/ui/page-header/page-header';
import { provideIcons } from '@ng-icons/core';
import { lucideCoins } from '@ng-icons/lucide';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { WalletReconciliationPanel } from '../../components/wallet-reconciliation/wallet-reconciliation';
import { PurchaseRefund } from '../../components/purchase-refund/purchase-refund';
@Component({
  selector: 'app-economy-operations-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideIcons({ lucideCoins })],
  imports: [PageHeader, TranslocoDirective, WalletReconciliationPanel, PurchaseRefund],
  template: `<div
    *transloco="let t; prefix: 'consumables.operations'"
    class="flex min-w-0 flex-col gap-6"
  >
    <app-page-header icon="lucideCoins" [title]="t('title')" [description]="t('description')" />
    <div class="grid min-w-0 items-start gap-6 xl:grid-cols-2">
      <app-wallet-reconciliation /><app-purchase-refund />
    </div>
  </div>`,
})
export class EconomyOperationsPage {}
