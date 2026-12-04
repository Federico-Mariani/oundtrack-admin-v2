import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronRight } from '@ng-icons/lucide';
import { Avatar } from '@shared/ui/avatar/avatar';
import { USERS_NAVIGATION } from '../../routing/users.navigation';

@Component({
  selector: 'app-user-identity-cell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Avatar, RouterLink, HlmButton, NgIcon],
  providers: [provideIcons({ lucideChevronRight })],
  templateUrl: './user-identity-cell.html',
})
export class UserIdentityCell {
  readonly id = input.required<string>();
  readonly avatarUrl = input.required<string | null>();
  readonly username = input.required<string>();
  readonly actionLabel = input.required<string>();
  readonly accessibleLabel = input.required<string>();
  protected readonly navigation = USERS_NAVIGATION;
}
