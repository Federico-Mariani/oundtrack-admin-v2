import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';
import { USERS_NAVIGATION } from '../../routing/users.navigation';

@Component({
  selector: 'app-user-open-cell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, HlmButton],
  template: `<a
    hlmBtn
    variant="link"
    size="sm"
    class="max-w-full justify-start truncate px-0"
    [routerLink]="navigation.detail(id())"
    [attr.aria-label]="accessibleLabel()"
    >{{ label() }}</a
  >`,
})
export class UserOpenCell {
  readonly id = input.required<string>();
  readonly label = input.required<string>();
  readonly accessibleLabel = input.required<string>();
  protected readonly navigation = USERS_NAVIGATION;
}
