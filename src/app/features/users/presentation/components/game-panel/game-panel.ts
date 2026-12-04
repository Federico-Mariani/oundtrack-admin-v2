import { HistoryTone } from '../user-history-card/history-tone';
import { UserHistoryCard } from '../user-history-card/user-history-card';
import { Clipboard } from '@angular/cdk/clipboard';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideUsersRound,
  lucideCopy,
  lucideGamepad2,
  lucideLayers,
  lucideTrophy,
  lucideZap,
} from '@ng-icons/lucide';
import { LocaleFormatService } from '@app/core/i18n/language/locale-format.service';
import { LanguageService } from '@app/core/i18n/language/language.service';
import { NotificationService } from '@app/core/notifications/notification.service';
import { Button } from '@shared/ui/button/button';
import { UsersFacade } from '../../../application/state/facades/users.facade';
import { UserSectionState } from '../section-state/section-state';
import { UsernameHistoryPanel } from '../username-history-panel/username-history-panel';
import { SoloGameHistoryPanel } from '../solo-game-history-panel/solo-game-history-panel';

const MatchStatus = { Pending: 'pending', Completed: 'completed' } as const;
const GameKind = { Ranked: 'ranked', Friendly: 'friendly' } as const;

@Component({
  selector: 'app-user-game-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    UserHistoryCard,
    NgIcon,
    TranslocoDirective,
    Button,
    UserSectionState,
    UsernameHistoryPanel,
    SoloGameHistoryPanel,
  ],
  providers: [
    provideIcons({
      lucideUsersRound,
      lucideCopy,
      lucideGamepad2,
      lucideLayers,
      lucideTrophy,
      lucideZap,
    }),
  ],
  templateUrl: './game-panel.html',
})
export class GamePanel {
  private readonly facade = inject(UsersFacade);
  readonly userId = input.required<string>();
  protected readonly data = this.facade.data;
  protected readonly requests = this.facade.requests;
  protected readonly gameKind = GameKind;
  protected readonly historyTone = HistoryTone;
  protected readonly matchStatus = MatchStatus;
  protected readonly format = inject(LocaleFormatService);
  private readonly locale = inject(LanguageService).activeLocale;
  private readonly clipboard = inject(Clipboard);
  private readonly toast = inject(NotificationService);
  private readonly i18n = inject(TranslocoService);
  protected readonly percent = computed(
    () => new Intl.NumberFormat(this.locale(), { style: 'percent', maximumFractionDigits: 1 }),
  );
  protected readonly kinds = computed(() => {
    const overview = this.data.game();
    return overview
      ? [
          { key: GameKind.Ranked, statistics: overview.ranked },
          { key: GameKind.Friendly, statistics: overview.friendly },
        ]
      : [];
  });

  protected reloadGame(): void {
    this.facade.actions.game({ id: this.userId() });
  }

  protected reloadMatches(): void {
    if (this.requests.recentMatches.isLoading()) return;
    const page = this.data.recentMatches();
    const before = page?.nextCursor ?? undefined;
    if (page && !before) return;
    this.facade.actions.recentMatches({ id: this.userId(), before });
  }

  protected copy(id: string): void {
    if (this.clipboard.copy(id))
      this.toast.success(this.i18n.translate('usersSupport.support.game.copied'));
    else this.toast.error(this.i18n.translate('usersSupport.support.profile.copyFailed'));
  }
}
