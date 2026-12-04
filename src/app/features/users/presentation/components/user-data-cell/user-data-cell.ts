import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideBadgeCheck,
  lucideCalendarDays,
  lucideCircleMinus,
  lucideMail,
} from '@ng-icons/lucide';

export const UserDataIcon = {
  Email: 'lucideMail',
  Verified: 'lucideBadgeCheck',
  Unverified: 'lucideCircleMinus',
  Joined: 'lucideCalendarDays',
} as const;

@Component({
  selector: 'app-user-data-cell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIcon],
  providers: [
    provideIcons({ lucideBadgeCheck, lucideCalendarDays, lucideCircleMinus, lucideMail }),
  ],
  template: `
    <div class="flex min-w-0 items-center gap-2 text-sm">
      <ng-icon [name]="icon()" class="shrink-0 text-muted-foreground" aria-hidden="true" />
      <span class="truncate" [title]="label()">{{ label() }}</span>
    </div>
  `,
})
export class UserDataCell {
  readonly icon = input.required<(typeof UserDataIcon)[keyof typeof UserDataIcon]>();
  readonly label = input.required<string>();
}
