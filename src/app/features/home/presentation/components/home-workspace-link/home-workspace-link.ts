import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon } from '@ng-icons/core';

@Component({
  selector: 'app-home-workspace-link',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, NgIcon],
  host: { class: 'block min-w-0' },
  templateUrl: './home-workspace-link.html',
})
export class HomeWorkspaceLink {
  readonly title = input.required<string>();
  readonly description = input.required<string>();
  readonly icon = input.required<string>();
  readonly commands = input.required<ReadonlyArray<string>>();
  readonly accent = input<'info' | 'warning' | 'neutral'>('neutral');
  readonly featured = input(false);
}
