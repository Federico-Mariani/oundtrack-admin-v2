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
  imports: [NgIcon, TranslocoDirective],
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
  protected readonly hasOutcomes = computed(() => {
    const { wins, draws, losses } = this.totals();
    return wins + draws + losses > 0;
  });
}
