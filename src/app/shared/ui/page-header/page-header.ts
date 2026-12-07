import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { Reveal } from '../motion/reveal';

@Component({
  selector: 'app-page-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIcon, Reveal],
  host: { class: 'block min-w-0' },
  template: `
    <header
      class="flex flex-wrap items-center justify-between gap-(--layout-panel) motion-safe:[&>[catalogAction]]:animate-arrive"
    >
      <div appReveal="heading" class="min-w-0 space-y-3">
        <ng-content select="[pageContext]" />
        <h1
          data-reveal-item
          class="text-4xl leading-[1.05] font-normal tracking-[-0.045em] wrap-anywhere sm:text-5xl xl:text-[3.5rem]"
          [textContent]="title()"
        ></h1>
        <p
          data-reveal-item
          class="flex max-w-prose items-start gap-2 text-sm leading-relaxed text-muted-foreground"
        >
          <ng-icon [name]="icon()" class="mt-1 shrink-0 text-ember" aria-hidden="true" />
          {{ description() }}
        </p>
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
