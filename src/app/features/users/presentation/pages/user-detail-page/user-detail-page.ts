import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoDirective } from '@jsverse/transloco';
import { provideIcons } from '@ng-icons/core';
import { lucideUserRound } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { map } from 'rxjs';
import { PageHeader } from '@shared/ui/page-header/page-header';
import { Tabs } from '@shared/ui/tabs/tabs';
import { TabContent } from '@shared/ui/tabs/tab-content';
import { RequestErrorCode } from '@shared/state/request/request-error';
import { UsersFacade } from '../../../application/state/facades/users.facade';
import { USERS_NAVIGATION } from '../../routing/users.navigation';
import { ProfilePanel } from '../../components/profile-panel/profile-panel';
import { GamePanel } from '../../components/game-panel/game-panel';
import { EconomyPanel } from '../../components/economy-panel/economy-panel';
import { UserSectionState } from '../../components/section-state/section-state';

const PlayerSection = { Profile: 'profile', Game: 'game', Economy: 'economy' } as const;

@Component({
  selector: 'app-user-detail-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    PageHeader,
    TranslocoDirective,
    RouterLink,
    HlmButton,
    Tabs,
    TabContent,
    ProfilePanel,
    GamePanel,
    EconomyPanel,
    UserSectionState,
  ],
  providers: [provideIcons({ lucideUserRound })],
  templateUrl: './user-detail-page.html',
})
export class UserDetailPage {
  private readonly route = inject(ActivatedRoute);
  private readonly facade = inject(UsersFacade);
  private readonly routeId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('userId')?.toLowerCase() ?? null)),
  );
  protected readonly section = signal<string>(PlayerSection.Profile);
  protected readonly sections = PlayerSection;
  protected readonly navigation = USERS_NAVIGATION;
  protected readonly errors = RequestErrorCode;
  protected readonly requests = this.facade.requests;
  protected readonly data = this.facade.data;
  protected readonly profile = computed(() => {
    const profile = this.data.profile();
    return profile?.account.id === this.routeId() ? profile : null;
  });

  constructor() {
    effect((onCleanup) => {
      const id = this.routeId();
      untracked(() => {
        this.section.set(PlayerSection.Profile);
        if (id) this.facade.actions.profile({ id });
      });
      onCleanup(() => {
        this.reset();
      });
    });
    effect(() => {
      const id = this.routeId();
      const section = this.section();
      if (!id || this.data.profile()?.account.id !== id) return;
      untracked(() => {
        if (section === PlayerSection.Game) {
          if (this.requests.game.isIdle()) this.facade.actions.game({ id });
          if (this.requests.recentMatches.isIdle()) this.facade.actions.recentMatches({ id });
        }
        if (section === PlayerSection.Economy && this.requests.economy.isIdle()) {
          this.facade.actions.economy({ id });
          this.facade.actions.inventory({ id });
          this.facade.actions.orders({ id });
          this.facade.actions.transactions({ id });
        }
      });
    });
  }

  protected reloadProfile(): void {
    const id = this.routeId();
    if (id) this.facade.actions.profile({ id });
  }

  private reset(): void {
    this.facade.actions.resetProfile();
    this.facade.actions.resetGame();
    this.facade.actions.resetRecentMatches();
    this.facade.actions.resetEconomy();
    this.facade.actions.resetInventory();
    this.facade.actions.resetOrders();
    this.facade.actions.resetTransactions();
    this.facade.actions.resetGrant();
  }
}
