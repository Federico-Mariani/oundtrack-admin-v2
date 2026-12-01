import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NgIcon } from '@ng-icons/core';

@Component({
  selector: 'app-page-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIcon],
  host: { class: 'block min-w-0' },
  template: `
    <header class="flex flex-wrap items-center justify-between gap-4">
      <div class="min-w-0 space-y-2">
        <div class="flex items-center gap-3">
          <span
            class="flex size-8 shrink-0 items-center justify-center rounded-md border bg-card text-primary shadow-sm"
          >
            <ng-icon [name]="icon()" aria-hidden="true" />
          </span>
          <h1 class="text-2xl font-semibold tracking-tight">{{ title() }}</h1>
        </div>
        <p class="max-w-prose text-sm text-muted-foreground">{{ description() }}</p>
      </div>
      <ng-content />
    </header>
  `,
})
export class PageHeader {
  readonly title = input.required<string>();
  readonly description = input.required<string>();
  readonly icon = input.required<string>();
}
