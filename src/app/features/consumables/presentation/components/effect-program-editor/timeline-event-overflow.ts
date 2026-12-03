import { afterNextRender, DestroyRef, Directive, ElementRef, inject, signal } from '@angular/core';

@Directive({
  selector: '[appTimelineEventOverflow]',
  exportAs: 'timelineEventOverflow',
  host: { '(scroll)': 'refresh()' },
})
export class TimelineEventOverflow {
  private readonly viewport = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly more = signal(false);
  readonly hasMore = this.more.asReadonly();

  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      this.refresh();
      const observer = new ResizeObserver(() => {
        this.refresh();
      });
      observer.observe(this.viewport);
      const content = this.viewport.firstElementChild;
      if (content) observer.observe(content);
      destroy.onDestroy(() => {
        observer.disconnect();
      });
    });
  }

  protected refresh(): void {
    const { clientWidth, scrollWidth, scrollLeft } = this.viewport;
    // scrollLeft can be fractional and layout widths are rounded to whole CSS pixels.
    this.more.set(clientWidth > 0 && scrollWidth - clientWidth - scrollLeft > 1);
  }
}
