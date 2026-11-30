import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { WalletReconciliationPanel } from '../../components/wallet-reconciliation/wallet-reconciliation';
import { PurchaseRefund } from '../../components/purchase-refund/purchase-refund';
@Component({
  selector: 'app-economy-operations-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoDirective, WalletReconciliationPanel, PurchaseRefund],
  template: `<div *transloco="let t; prefix: 'consumables.operations'" class="space-y-6">
    <header class="space-y-1">
      <p class="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {{ t('eyebrow') }}
      </p>
      <h1 class="text-2xl font-semibold tracking-tight">{{ t('title') }}</h1>
      <p class="max-w-2xl text-sm text-muted-foreground">{{ t('description') }}</p>
    </header>
    <div class="grid items-start gap-5 xl:grid-cols-2">
      <app-wallet-reconciliation /><app-purchase-refund />
    </div>
  </div>`,
})
export class EconomyOperationsPage {}
