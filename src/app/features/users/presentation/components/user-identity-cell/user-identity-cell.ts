import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Avatar } from '@shared/ui/avatar/avatar';

@Component({
  selector: 'app-user-identity-cell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Avatar],
  templateUrl: './user-identity-cell.html',
})
export class UserIdentityCell {
  readonly avatarUrl = input.required<string | null>();
  readonly username = input.required<string>();
}
