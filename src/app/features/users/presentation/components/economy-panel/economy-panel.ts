import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';
import { TranslocoDirective } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCoins, lucidePackage, lucideReceiptText, lucideWallet } from '@ng-icons/lucide';
import { CONSUMABLES_NAVIGATION } from '@features/consumables';
import { LocaleFormatService } from '@app/core/i18n/language/locale-format.service';
import { Button } from '@shared/ui/button/button';
import {
  PlayerOrderChannel,
  PlayerOrderKind,
  type PlayerOrder,
} from '../../../domain/models/player-economy.model';
import { UsersFacade } from '../../../application/state/facades/users.facade';
import { UserSectionState } from '../section-state/section-state';

@Component({
  selector: 'app-user-economy-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIcon, TranslocoDirective, RouterLink, HlmButton, Button, UserSectionState],
  providers: [provideIcons({ lucideCoins, lucidePackage, lucideReceiptText, lucideWallet })],
  templateUrl: './economy-panel.html',
})
export class EconomyPanel {
  private readonly facade = inject(UsersFacade);
  readonly userId = input.required<string>();
  protected readonly format = inject(LocaleFormatService);
  protected readonly data = this.facade.data;
  protected readonly requests = this.facade.requests;
  protected readonly refundRoute = CONSUMABLES_NAVIGATION.operations();
  protected readonly coinsChannel = PlayerOrderChannel.Coins;
  private readonly refunded = computed(
    () =>
      new Set(
        this.data
          .orders()
          ?.items.filter((order) => order.kind === PlayerOrderKind.Refund)
          .map((order) => order.originalOrderId) ?? [],
      ),
  );
  protected readonly isRefunded = (order: PlayerOrder): boolean =>
    this.refunded().has(order.orderId);
  protected readonly walletAllowsRefund = computed(
    () => this.requests.economy.isSuccess() && this.data.economy()?.reconciled === true,
  );
  protected readonly isRefundCandidate = (order: PlayerOrder): boolean =>
    order.kind === PlayerOrderKind.Purchase &&
    order.channel === PlayerOrderChannel.Coins &&
    !this.isRefunded(order);
  protected reloadInventory(): void {
    this.facade.actions.inventory({ id: this.userId() });
  }
  protected reloadWallet(): void {
    if (this.requests.economy.isLoading()) return;
    this.facade.actions.economy({ id: this.userId() });
  }
  protected loadTransactions(): void {
    if (this.requests.transactions.isLoading()) return;
    const before = this.data.transactions()?.nextCursor ?? undefined;
    if (this.data.transactions() && !before) return;
    this.facade.actions.transactions({
      id: this.userId(),
      before,
    });
  }
  protected loadOrders(): void {
    if (this.requests.orders.isLoading()) return;
    const before = this.data.orders()?.nextCursor ?? undefined;
    if (this.data.orders() && !before) return;
    this.facade.actions.orders({
      id: this.userId(),
      before,
    });
  }
}
