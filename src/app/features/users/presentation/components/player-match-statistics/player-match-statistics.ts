import { PanelHeading } from '@shared/ui/panel-heading/panel-heading';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideCircleCheck,
  lucideCirclePause,
  lucideCrosshair,
  lucideTrophy,
  lucideUsersRound,
} from '@ng-icons/lucide';
import { LanguageService } from '@app/core/i18n/language/language.service';
import { LocaleFormatService } from '@app/core/i18n/language/locale-format.service';
import type { GameStatistics } from '../../../domain/models/player-game.model';

@Component({
  selector: 'app-player-match-statistics',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PanelHeading, NgIcon, TranslocoDirective],
  providers: [
    provideIcons({
      lucideCircleCheck,
      lucideCirclePause,
      lucideCrosshair,
      lucideTrophy,
      lucideUsersRound,
    }),
  ],
  host: { class: 'block min-w-0' },
  templateUrl: './player-match-statistics.html',
})
export class PlayerMatchStatistics {
  readonly statistics = input.required<GameStatistics>();
  readonly ranked = input.required<boolean>();
  protected readonly format = inject(LocaleFormatService);
  private readonly locale = inject(LanguageService).activeLocale;
  private readonly percent = computed(
    () => new Intl.NumberFormat(this.locale(), { style: 'percent', maximumFractionDigits: 1 }),
  );
  protected readonly totals = computed(() => this.statistics().totals);
  protected readonly accuracy = computed(() => {
    const { reliable, totals } = this.statistics();
    return reliable && totals.accuracy !== null ? this.percent().format(totals.accuracy) : null;
  });
  protected readonly outcomeChart = computed(() => {
    const { wins, draws, losses } = this.totals();
    const total = wins + draws + losses;
    if (
      total <= 0 ||
      ![wins, draws, losses, total].every((value) => Number.isFinite(value) && value >= 0)
    ) {
      return null;
    }
    const winsShare = (wins / total) * 100;
    const drawsShare = (draws / total) * 100;
    return { total, wins: winsShare, draws: drawsShare, losses: (losses / total) * 100 };
  });
}
