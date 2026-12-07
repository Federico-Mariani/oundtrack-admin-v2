import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowLeft } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { Reveal } from '@shared/ui/motion/reveal';
import { Shimmer } from '@shared/ui/shimmer/shimmer';
import { Avatar } from '@shared/ui/avatar/avatar';
import { EmailVerificationBadge } from '../email-verification-badge/email-verification-badge';
import type { PlayerAccount } from '../../../domain/models/player-account.model';
import { USERS_NAVIGATION } from '../../routing/users.navigation';

@Component({
  selector: 'app-player-record-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    Reveal,
    Avatar,
    Shimmer,
    HlmButton,
    NgIcon,
    RouterLink,
    TranslocoDirective,
    EmailVerificationBadge,
  ],
  providers: [provideIcons({ lucideArrowLeft })],
  host: { class: 'block min-w-0' },
  templateUrl: './player-record-header.html',
})
export class PlayerRecordHeader {
  readonly loading = input(false);
  readonly account = input.required<PlayerAccount | null>();
  protected readonly navigation = USERS_NAVIGATION;
}
