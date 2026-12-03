import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideEllipsis } from '@ng-icons/lucide';
import type { ButtonVariant } from '@shared/types/button-variant';
import { IconButton } from '../icon-button/icon-button';
import { ActionMenu } from './action-menu';
import type { ActionMenuItem } from './action-menu-item';

@Component({
  selector: 'app-action-menu-button',
  imports: [IconButton, ActionMenu],
  providers: [provideIcons({ lucideEllipsis })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex justify-end' },
  template: `
    <app-icon-button
      icon="lucideEllipsis"
      size="icon-sm"
      [variant]="variant()"
      [ariaLabel]="label()"
      [disabled]="disabled()"
      [menu]="menu"
    />
    <ng-template #menu
      ><app-action-menu [items]="items()" (selected)="selected.emit($event)"
    /></ng-template>
  `,
})
export class ActionMenuButton<TValue extends string> {
  readonly label = input.required<string>();
  readonly items = input.required<ReadonlyArray<ActionMenuItem<TValue>>>();
  readonly disabled = input(false);
  readonly variant = input<ButtonVariant>('ghost');
  readonly selected = output<TValue>();
}
