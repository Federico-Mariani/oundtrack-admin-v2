import { UserHistoryCard } from '../user-history-card/user-history-card';
import { provideIcons } from '@ng-icons/core';
import { lucideGamepad2, lucideCopy } from '@ng-icons/lucide';
import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  output,
  untracked,
} from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { LocaleFormatService } from '@app/core/i18n/language/locale-format.service';
import { Button } from '@shared/ui/button/button';
import { UsersFacade } from '../../../application/state/facades/users.facade';
import { UserSectionState } from '../section-state/section-state';

@Component({
  selector: 'app-user-solo-game-history-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [UserHistoryCard, TranslocoDirective, Button, UserSectionState],
  providers: [provideIcons({ lucideGamepad2, lucideCopy })],
  templateUrl: './solo-game-history-panel.html',
})
export class SoloGameHistoryPanel {
  private readonly facade = inject(UsersFacade);
  readonly userId = input.required<string>();
  readonly copyGame = output<string>();
  protected readonly page = this.facade.data.soloGames;
  protected readonly request = this.facade.requests.soloGames;
  protected readonly format = inject(LocaleFormatService);

  constructor() {
    effect((onCleanup) => {
      const id = this.userId();
      untracked(() => {
        this.facade.actions.soloGames({ id });
      });
      onCleanup(() => {
        this.facade.actions.resetSoloGames();
      });
    });
  }

  protected loadMore(): void {
    if (this.request.isLoading()) return;
    const page = this.page();
    const before = page?.nextCursor ?? undefined;
    if (page && !before) return;
    this.facade.actions.soloGames({ id: this.userId(), before });
  }
}
