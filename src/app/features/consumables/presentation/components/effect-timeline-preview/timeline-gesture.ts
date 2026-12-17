import { Injectable, type OnDestroy, signal } from '@angular/core';
import type { TimelinePath } from '../../forms/effect-timeline.form';
import type { ClipPosition } from '../../forms/timeline-tracks.form';
import type { TimelineClip } from '../../view-models/effect-timeline.view-model';
import {
  fitTimelineDuration,
  type TimelineDurationBounds,
} from '../../view-models/timeline-duration.view-model';
import type { TimelineScale } from '../../view-models/timeline-scale.view-model';
import { clipDragDuration, snapTimelinePosition } from './timeline-snap';

export interface ClipDurationChange {
  readonly path: TimelinePath;
  readonly durationMs: number;
}

export interface ClipDrag extends ClipPosition {
  readonly durationMs: number;
  readonly resizing: boolean;
  readonly height: number;
}

interface DragOrigin {
  readonly clip: TimelineClip;
  readonly viewport: HTMLElement;
  readonly scale: TimelineScale;
  readonly edges: ReadonlyArray<number>;
  readonly offset: number;
  readonly height: number;
  readonly rails: number;
  readonly limits?: TimelineDurationBounds;
}

@Injectable()
export class TimelineGesture implements OnDestroy {
  private session:
    | (DragOrigin & { pointer: number; x: number; y: number; scroll: number; target: HTMLElement })
    | null = null;
  private readonly drag = signal<ClipDrag | null>(null);
  readonly preview = this.drag.asReadonly();
  private frame = 0;
  private dragged = false;

  resetClick(): void {
    if (!this.session) this.dragged = false;
  }

  begin(event: PointerEvent, origin: DragOrigin): void {
    if (
      event.button !== 0 ||
      !event.isPrimary ||
      this.session ||
      !(event.currentTarget instanceof HTMLElement)
    )
      return;
    const target = event.currentTarget;
    this.dragged = false;
    target.setPointerCapture(event.pointerId);
    this.session = {
      ...origin,
      target,
      pointer: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      scroll: origin.viewport.scrollLeft,
    };
  }

  update(event: PointerEvent): void {
    const session = this.session;
    if (session?.pointer !== event.pointerId) return;
    if (!this.dragged && Math.hypot(event.clientX - session.x, event.clientY - session.y) < 4)
      return;
    this.dragged = true;
    const { viewport, clip, scale, limits, height } = session;
    const delta =
      (event.clientX - session.x + viewport.scrollLeft - session.scroll) / scale.pixelsPerMs;
    const precise = event.altKey;
    const original = clip.end - clip.start;
    const durationMs = limits
      ? fitTimelineDuration(
          clipDragDuration(original, clip.start, delta, scale.gridMs, precise),
          limits,
        )
      : original;
    const offset = Math.round((event.clientY - session.y) / height);
    const rail = limits ? clip.rail : Math.max(-1, Math.min(session.rails, clip.rail + offset));
    const start =
      limits || Math.abs(delta * scale.pixelsPerMs) < 4
        ? clip.start
        : Math.max(session.offset, snappedStart(clip.start + delta, original, session, precise));
    this.drag.set({ key: clip.key, start, rail, height, durationMs, resizing: !!limits });
    if (this.frame) cancelAnimationFrame(this.frame);
    const box = viewport.getBoundingClientRect();
    const speed = event.clientX < box.left + 24 ? -10 : event.clientX > box.right - 24 ? 10 : 0;
    if (
      speed &&
      (speed < 0
        ? viewport.scrollLeft > 0
        : viewport.scrollLeft + viewport.clientWidth < viewport.scrollWidth)
    ) {
      this.frame = requestAnimationFrame(() => {
        viewport.scrollLeft += speed;
        this.update(event);
      });
    }
  }

  finish(event: PointerEvent): ClipDrag | null {
    if (this.session?.pointer !== event.pointerId) return null;
    this.update(event);
    const drag = this.preview();
    this.cancel();
    return drag;
  }

  cancel(event?: PointerEvent): void {
    if (event && event.pointerId !== this.session?.pointer) return;
    if (this.frame) cancelAnimationFrame(this.frame);
    this.frame = 0;
    const session = this.session;
    this.session = null;
    this.drag.set(null);
    if (session?.target.hasPointerCapture(session.pointer))
      session.target.releasePointerCapture(session.pointer);
  }

  suppressClick(event: MouseEvent): boolean {
    const suppressed = event.detail !== 0 && this.dragged;
    this.dragged = false;
    return suppressed;
  }

  ngOnDestroy(): void {
    this.cancel();
  }
}

function snappedStart(raw: number, duration: number, origin: DragOrigin, precise: boolean): number {
  if (precise) return Math.round(raw);
  let nearest = snapTimelinePosition(raw, origin.scale.gridMs);
  let distance = 7 / origin.scale.pixelsPerMs;
  for (const edge of origin.edges) {
    for (const position of [edge, edge - duration]) {
      if (Math.abs(position - raw) < distance) {
        nearest = position;
        distance = Math.abs(position - raw);
      }
    }
  }
  return nearest;
}
