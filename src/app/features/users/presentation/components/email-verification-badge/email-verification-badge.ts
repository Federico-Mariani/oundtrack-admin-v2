import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBadgeCheck, lucideCircleMinus } from '@ng-icons/lucide';

@Component({
  selector: 'app-email-verification-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIcon],
  providers: [provideIcons({ lucideBadgeCheck, lucideCircleMinus })],
  template: `
    <span
      class="inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium text-foreground"
      [class]="verified() ? 'border-success/35 bg-success/10' : 'border-warning/40 bg-warning/10'"
    >
      <ng-icon
        [name]="verified() ? 'lucideBadgeCheck' : 'lucideCircleMinus'"
        [class]="verified() ? 'shrink-0 text-success' : 'shrink-0 text-warning'"
        aria-hidden="true"
      />
      <span class="truncate" [title]="label()">{{ label() }}</span>
    </span>
  `,
})
export class EmailVerificationBadge {
  readonly verified = input.required<boolean>();
  readonly label = input.required<string>();
}
