import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { provideIcons } from '@ng-icons/core';
import { lucideKeyRound, lucidePencilLine, lucideUserPlus } from '@ng-icons/lucide';
import { LocaleFormatService } from '@app/core/i18n/language/locale-format.service';
import {
  UsernameEventAction,
  type PlayerUsernameEvent,
} from '../../../domain/models/player-username-event.model';
import { UserHistoryCard } from '../user-history-card/user-history-card';
import { HistoryTone } from '../user-history-card/history-tone';

@Component({
  selector: 'app-username-event-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [UserHistoryCard, TranslocoDirective],
  providers: [provideIcons({ lucideKeyRound, lucidePencilLine, lucideUserPlus })],
  templateUrl: './username-event-card.html',
})
export class UsernameEventCard {
  readonly event = input.required<PlayerUsernameEvent>();
  protected readonly format = inject(LocaleFormatService);
  protected readonly actions = UsernameEventAction;
  protected readonly historyTone = HistoryTone;
}
