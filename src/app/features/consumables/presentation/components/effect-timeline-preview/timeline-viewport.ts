import {
  afterNextRender,
  computed,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  Injector,
  input,
  signal,
} from '@angular/core';
import type { EffectTimelineViewModel } from '../../view-models/effect-timeline.view-model';
import {
  markerLayout,
  DEFAULT_PIXELS_PER_SECOND,
  MAX_CANVAS_PX,
  MAX_PIXELS_PER_SECOND,
  timelineScale,
  visibleTicks,
} from '../../view-models/timeline-scale.view-model';

@Directive({
  selector: '[appTimelineViewport]',
  exportAs: 'timelineViewport',
  host: { '(scroll)': 'scroll.set(element.scrollLeft)', '(wheel)': 'wheel($event)' },
})
export class TimelineViewport {
  readonly event = input<EffectTimelineViewModel>(undefined, { alias: 'appTimelineViewport' });
  private readonly end = computed(() => this.event()?.end ?? 0);
  readonly markers = computed(() => markerLayout(this.event(), this.scale().pixelsPerMs));
  readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly destroy = inject(DestroyRef);
  private readonly width = signal(560);
  protected readonly scroll = signal(0);
  private readonly zoom = signal<number | null>(DEFAULT_PIXELS_PER_SECOND);
  readonly scale = computed(() => timelineScale(this.end(), this.width(), this.zoom()));
  readonly ticks = computed(() => visibleTicks(this.scale(), this.scroll(), this.width()));
  readonly fitting = computed(() => this.zoom() === null);
  readonly canEnlarge = computed(
    () =>
      this.scale().pixelsPerMs < MAX_PIXELS_PER_SECOND / 1000 && this.scale().width < MAX_CANVAS_PX,
  );
  readonly canReduce = computed(() => this.scale().width > this.width());

  constructor() {
    afterNextRender(() => {
      this.width.set(this.element.clientWidth || 560);
      if (typeof ResizeObserver === 'undefined') return;
      const resize = new ResizeObserver(() => {
        if (this.element.clientWidth) this.width.set(this.element.clientWidth);
      });
      resize.observe(this.element);
      this.destroy.onDestroy(() => {
        resize.disconnect();
      });
    });
  }

  change(direction: number, anchor = this.width() / 2): void {
    if (!direction) {
      this.zoom.set(this.fitting() ? DEFAULT_PIXELS_PER_SECOND : null);
      this.element.scrollLeft = 0;
      return;
    }
    const before = this.scale();
    const time = Math.min(this.end(), (this.element.scrollLeft + anchor) / before.pixelsPerMs);
    const pixels = before.pixelsPerMs * 1000 * (direction > 0 ? 2 : 0.5);
    if (direction < 0 && timelineScale(this.end(), this.width(), pixels).width <= this.width()) {
      this.zoom.set(null);
      this.element.scrollLeft = 0;
      return;
    }
    this.zoom.set(Math.min(MAX_PIXELS_PER_SECOND, pixels));
    const left = this.element.scrollLeft + time * (this.scale().pixelsPerMs - before.pixelsPerMs);
    afterNextRender(
      () => {
        this.element.scrollLeft = left;
      },
      { injector: this.injector },
    );
  }

  protected wheel(event: WheelEvent): void {
    if (!(event.ctrlKey || event.metaKey) || !event.deltaY) return;
    event.preventDefault();
    if (event.deltaY < 0 ? this.canEnlarge() : this.canReduce())
      this.change(
        -Math.sign(event.deltaY),
        event.clientX - this.element.getBoundingClientRect().left,
      );
  }
}
