import { ModalSize } from '@shared/ui/modal/modal-options';
import { PanelHeading } from '@shared/ui/panel-heading/panel-heading';
import { HistoryTone } from '../user-history-card/history-tone';
import { UserHistoryCard } from '../user-history-card/user-history-card';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  type ElementRef,
  inject,
  input,
  signal,
  ViewContainerRef,
  viewChild,
} from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideArrowDownLeft,
  lucideArrowUpRight,
  lucideRotateCcw,
  lucideShoppingBag,
  lucideCoins,
  lucidePackage,
  lucideReceiptText,
  lucideWallet,
} from '@ng-icons/lucide';
import { LocaleFormatService } from '@app/core/i18n/language/locale-format.service';
import { Button } from '@shared/ui/button/button';
import {
  PlayerOrderChannel,
  PlayerOrderKind,
  type PlayerOrder,
} from '../../../domain/models/player-economy.model';
import { UsersFacade } from '../../../application/state/facades/users.facade';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthFacade } from '@features/auth';
import { ModalService } from '@shared/ui/modal/modal.service';
import { RefundConfirmation } from '../refund-confirmation/refund-confirmation';
import { UserSectionState } from '../section-state/section-state';

@Component({
  selector: 'app-user-economy-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PanelHeading, UserHistoryCard, NgIcon, TranslocoDirective, Button, UserSectionState],
  providers: [
    provideIcons({
      lucideArrowDownLeft,
      lucideArrowUpRight,
      lucideRotateCcw,
      lucideShoppingBag,
      lucideCoins,
      lucidePackage,
      lucideReceiptText,
      lucideWallet,
    }),
  ],
  templateUrl: './economy-panel.html',
})
export class EconomyPanel {
  private readonly facade = inject(UsersFacade);
  private readonly auth = inject(AuthFacade);
  private readonly container = inject(ViewContainerRef);
  private readonly modal = inject(ModalService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly ordersHeading = viewChild<ElementRef<HTMLElement>>('ordersHeading');
  private readonly reviewing = signal(false);
  protected readonly actorId = computed(() => this.auth.data.user()?.id ?? null);
  readonly userId = input.required<string>();
  protected readonly historyTone = HistoryTone;
  protected readonly orderKind = PlayerOrderKind;
  protected readonly format = inject(LocaleFormatService);
  protected readonly data = this.facade.data;
  protected readonly requests = this.facade.requests;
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
  protected reviewRefund(order: PlayerOrder): void {
    const actorId = this.actorId();
    const userId = this.userId();
    if (
      !actorId ||
      this.reviewing() ||
      this.data.profile()?.account.id !== userId ||
      !this.walletAllowsRefund() ||
      !this.isRefundCandidate(order) ||
      !this.data.orders()?.items.includes(order)
    )
      return;

    this.facade.actions.resetRefund();
    this.reviewing.set(true);
    this.modal
      .open(
        RefundConfirmation,
        { userId, order, command: { actorId, orderId: order.orderId } },
        {
          viewContainerRef: this.container,
          disableClose: true,
          size: ModalSize.Compact,
        },
      )
      .closed$.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.reviewing.set(false);
        if (this.userId() !== userId || this.data.profile()?.account.id !== userId) return;
        const verifyOutcome = !this.requests.refund.isIdle();
        this.facade.actions.resetRefund();
        if (verifyOutcome) {
          this.reloadCoinOperations(userId);
          this.ordersHeading()?.nativeElement.focus();
        }
      });
  }

  private reloadCoinOperations(id: string): void {
    this.facade.actions.resetEconomy();
    this.facade.actions.resetInventory();
    this.facade.actions.resetOrders();
    this.facade.actions.resetTransactions();
    this.facade.actions.economy({ id });
    this.facade.actions.inventory({ id });
    this.facade.actions.orders({ id });
    this.facade.actions.transactions({ id });
  }

  protected reloadOperator(): void {
    this.auth.actions.reloadCurrentUser();
  }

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
