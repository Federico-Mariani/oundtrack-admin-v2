import { Clipboard } from '@angular/cdk/clipboard';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { LocaleFormatService } from '@app/core/i18n/language/locale-format.service';
import { LanguageService } from '@app/core/i18n/language/language.service';
import { NotificationService } from '@app/core/notifications/notification.service';
import { Button } from '@shared/ui/button/button';
import type { PlayerGame } from '../../../domain/models/player-game.model';

const GameKind = { Ranked: 'ranked', Friendly: 'friendly' } as const;

@Component({
  selector: 'app-user-game-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoDirective, Button],
  templateUrl: './game-panel.html',
})
export class GamePanel {
  readonly game = input.required<PlayerGame>();
  protected readonly format = inject(LocaleFormatService);
  private readonly locale = inject(LanguageService).activeLocale;
  private readonly clipboard = inject(Clipboard);
  private readonly toast = inject(NotificationService);
  private readonly i18n = inject(TranslocoService);
  protected readonly percent = computed(
    () => new Intl.NumberFormat(this.locale(), { style: 'percent', maximumFractionDigits: 1 }),
  );
  protected readonly kinds = computed(() => [
    { key: GameKind.Ranked, statistics: this.game().overview.ranked },
    { key: GameKind.Friendly, statistics: this.game().overview.friendly },
  ]);

  protected copy(id: string): void {
    if (this.clipboard.copy(id))
      this.toast.success(this.i18n.translate('usersSupport.support.game.copied'));
    else this.toast.error(this.i18n.translate('usersSupport.support.profile.copyFailed'));
  }
}
