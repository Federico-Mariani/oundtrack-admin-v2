import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NgIcon } from '@ng-icons/core';

@Component({
  selector: 'app-page-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIcon],
  host: {
    class:
      'block min-w-0 rounded-2xl border bg-card bg-linear-to-br from-primary/8 to-card p-(--layout-panel) shadow-sm',
  },
  template: `
    <header class="flex flex-wrap items-center justify-between gap-(--layout-panel)">
      <div class="flex min-w-0 items-center gap-(--layout-detail)">
        <span
          class="flex size-11 shrink-0 items-center justify-center rounded-xl border bg-card text-primary shadow-sm"
        >
          <ng-icon [name]="icon()" aria-hidden="true" />
        </span>
        <div class="min-w-0 space-y-1">
          <h1 class="text-2xl font-semibold tracking-tight wrap-anywhere">{{ title() }}</h1>
          <p class="max-w-prose text-sm leading-relaxed text-muted-foreground">
            {{ description() }}
          </p>
        </div>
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
