import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideLayers, lucideTrendingUp, lucideTrophy, lucideZap } from '@ng-icons/lucide';
import { LocaleFormatService } from '@app/core/i18n/language/locale-format.service';
import type { PlayerProgression } from '../../../domain/models/player-game.model';

@Component({
  selector: 'app-player-progression-summary',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIcon, TranslocoDirective],
  providers: [provideIcons({ lucideLayers, lucideTrendingUp, lucideTrophy, lucideZap })],
  host: { class: 'block min-w-0' },
  templateUrl: './player-progression-summary.html',
})
export class PlayerProgressionSummary {
  readonly overview = input.required<PlayerProgression>();
  protected readonly format = inject(LocaleFormatService);
}
