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
      <div class="flex min-w-0 items-center gap-(--layout-detail)">
        <span
          class="flex size-10 shrink-0 items-center justify-center rounded-xl border"
          [class]="
            accent() === 'warning'
              ? 'border-warning/25 bg-warning/10 text-warning'
              : 'border-info/25 bg-info/10 text-info'
          "
        >
          <ng-icon [name]="icon()" class="text-lg" aria-hidden="true" />
        </span>
        <div class="min-w-0 space-y-1">
          <h2
            #heading
            class="text-base font-semibold wrap-anywhere"
            [attr.tabindex]="focusable() ? -1 : null"
          >
            {{ title() }}
          </h2>
          <p class="text-sm leading-relaxed text-muted-foreground">{{ description() }}</p>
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
