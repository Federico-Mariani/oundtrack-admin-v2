import {
  ChangeDetectionStrategy,
  Component,
  type ElementRef,
  input,
  viewChild,
} from '@angular/core';
import { NgIcon } from '@ng-icons/core';

@Component({
  selector: 'app-panel-heading',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIcon],
  host: { class: 'block min-w-0' },
  template: `
    <header class="flex flex-wrap items-center justify-between gap-(--layout-detail)">
      <div class="flex min-w-0 items-start gap-3">
        <span
          class="flex size-9 shrink-0 items-center justify-center rounded-lg"
          [class]="
            accent() === 'warning' ? 'bg-warning/10 text-warning' : 'bg-tile text-foreground'
          "
        >
          <ng-icon [name]="icon()" class="text-lg" aria-hidden="true" />
        </span>
        <div class="min-w-0 space-y-1">
          <h2
            #heading
            class="text-lg leading-tight font-medium tracking-tight wrap-anywhere"
            [attr.tabindex]="focusable() ? -1 : null"
          >
            {{ title() }}
          </h2>
          <p class="text-[0.8125rem] leading-snug text-muted-foreground">{{ description() }}</p>
        </div>
      </div>
      <ng-content />
    </header>
  `,
})
export class PanelHeading {
  private readonly heading = viewChild.required<ElementRef<HTMLHeadingElement>>('heading');

  readonly icon = input.required<string>();
  readonly title = input.required<string>();
  readonly description = input.required<string>();
  readonly accent = input<'info' | 'warning'>('info');
  readonly focusable = input(false);

  focus(): void {
    this.heading().nativeElement.focus();
  }
}
