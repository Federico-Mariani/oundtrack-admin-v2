import { PanelHeading } from '@shared/ui/panel-heading/panel-heading';
import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideClock3, lucideHeart, lucideHeartPulse, lucideRepeat2 } from '@ng-icons/lucide';
import { LocaleFormatService } from '@app/core/i18n/language/locale-format.service';
import type { PlayerProfile } from '../../../domain/models/player-profile.model';

@Component({
  selector: 'app-player-lives-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PanelHeading, NgIcon, TranslocoDirective],
  providers: [provideIcons({ lucideClock3, lucideHeart, lucideHeartPulse, lucideRepeat2 })],
  host: { class: 'block min-w-0' },
  templateUrl: './player-lives-panel.html',
})
export class PlayerLivesPanel {
  readonly lives = input.required<PlayerProfile['lives']>();
  protected readonly format = inject(LocaleFormatService);
}
