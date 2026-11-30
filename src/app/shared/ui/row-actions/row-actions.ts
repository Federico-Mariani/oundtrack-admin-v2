import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideEllipsis } from '@ng-icons/lucide';
import { HlmDropdownMenu, HlmDropdownMenuItem } from '@spartan-ng/helm/dropdown-menu';
import { IconButton } from '../icon-button/icon-button';
export interface RowAction {
  readonly label: string;
  readonly run: () => void;
}
@Component({
  selector: 'app-row-actions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconButton, HlmDropdownMenu, HlmDropdownMenuItem],
  providers: [provideIcons({ lucideEllipsis })],
  template: `<div class="flex justify-end">
      <app-icon-button
        icon="lucideEllipsis"
        variant="ghost"
        size="icon-sm"
        [ariaLabel]="label()"
        [menu]="menu"
      />
    </div>
    <ng-template #menu
      ><div hlmDropdownMenu class="w-56">
        @for (action of actions(); track action.label) {
          <button type="button" hlmDropdownMenuItem (triggered)="action.run()">
            {{ action.label }}
          </button>
        }
      </div></ng-template
    >`,
})
export class RowActions {
  readonly label = input.required<string>();
  readonly actions = input.required<ReadonlyArray<RowAction>>();
}
