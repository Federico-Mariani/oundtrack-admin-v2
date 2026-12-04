import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  untracked,
} from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { LocaleFormatService } from '@app/core/i18n/language/locale-format.service';
import { Button } from '@shared/ui/button/button';
import { UsersFacade } from '../../../application/state/facades/users.facade';
import { UsernameEventAction } from '../../../domain/models/player-username-event.model';
import { UserSectionState } from '../section-state/section-state';

@Component({
  selector: 'app-user-username-history-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoDirective, Button, UserSectionState],
  templateUrl: './username-history-panel.html',
})
export class UsernameHistoryPanel {
  private readonly facade = inject(UsersFacade);
  readonly userId = input.required<string>();
  protected readonly page = this.facade.data.usernameHistory;
  protected readonly request = this.facade.requests.usernameHistory;
  protected readonly format = inject(LocaleFormatService);
  protected readonly eventAction = UsernameEventAction;

  constructor() {
    effect((onCleanup) => {
      const id = this.userId();
      untracked(() => {
        this.facade.actions.usernameHistory({ id });
      });
      onCleanup(() => {
        this.facade.actions.resetUsernameHistory();
      });
    });
  }

  protected loadMore(): void {
    if (this.request.isLoading()) return;
    const page = this.page();
    const before = page?.nextCursor ?? undefined;
    if (page && !before) return;
    this.facade.actions.usernameHistory({ id: this.userId(), before });
  }
}
