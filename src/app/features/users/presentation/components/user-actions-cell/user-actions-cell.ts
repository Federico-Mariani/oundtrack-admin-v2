import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronRight } from '@ng-icons/lucide';
import { USERS_NAVIGATION } from '../../routing/users.navigation';

@Component({
  selector: 'app-user-actions-cell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, HlmButton, NgIcon],
  providers: [provideIcons({ lucideChevronRight })],
  template: `
    <a
      hlmBtn
      variant="outline"
      size="sm"
      class="w-full"
      [routerLink]="navigation.detail(id())"
      [attr.aria-label]="accessibleLabel()"
    >
      {{ label() }}
      <ng-icon name="lucideChevronRight" aria-hidden="true" />
    </a>
  `,
})
export class UserActionsCell {
  readonly id = input.required<string>();
  readonly label = input.required<string>();
  readonly accessibleLabel = input.required<string>();
  protected readonly navigation = USERS_NAVIGATION;
}
