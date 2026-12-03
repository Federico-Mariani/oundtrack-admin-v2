import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { HlmButton, type ButtonVariants } from '@spartan-ng/helm/button';

@Component({
  selector: 'app-inspector-action',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButton, NgIcon],
  templateUrl: './inspector-action.html',
  host: { class: 'inline-flex min-w-0 max-w-full' },
})
export class InspectorAction {
  readonly text = input.required<string>();
  readonly icon = input<string>();
  readonly active = input(false);
  readonly controls = input<string>();
  readonly disabled = input(false);
  readonly size = input<ButtonVariants['size']>('sm');
}
