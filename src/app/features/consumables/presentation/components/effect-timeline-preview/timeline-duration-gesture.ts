import { Injectable, signal } from '@angular/core';
import type { TimelinePath } from '../../forms/effect-timeline.form';
import {
  fitTimelineDuration,
  type TimelineDurationBounds,
} from '../../view-models/timeline-duration.view-model';

import { clipDragDuration } from './timeline-snap';

interface DragSession {
  readonly pointer: number;
  readonly origin: number;
  readonly durationMs: number;
  readonly msPerPixel: number;
  readonly key: string;
  readonly bounds: TimelineDurationBounds;
  readonly startMs: number;
  readonly gridMs: number;
}

export interface ClipDurationChange {
  readonly path: TimelinePath;
  readonly durationMs: number;
}

@Injectable()
export class TimelineDurationGesture {
  private session: DragSession | null = null;
  private readonly draft = signal<{ key: string; durationMs: number } | null>(null);
  readonly preview = this.draft.asReadonly();

  begin(
    event: PointerEvent,
    key: string,
    durationMs: number,
    msPerPixel: number,
    bounds: TimelineDurationBounds,
    startMs: number,
    gridMs: number,
  ): void {
    if (event.button !== 0 || !event.isPrimary || this.session || !Number.isFinite(msPerPixel))
      return;
    if (!(event.currentTarget instanceof HTMLElement)) return;
    event.preventDefault();
    event.currentTarget.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
    this.session = {
      pointer: event.pointerId,
      origin: event.clientX,
      durationMs,
      msPerPixel,
      key,
      bounds,
      startMs,
      gridMs,
    };
  }

  update(event: PointerEvent): void {
    const session = this.session;
    if (event.pointerId !== session?.pointer) return;
    this.draft.set({ key: session.key, durationMs: this.atPosition(session, event) });
  }

  finish(event: PointerEvent): number | undefined {
    const session = this.session;
    if (event.pointerId !== session?.pointer) return undefined;
    const durationMs = this.atPosition(session, event);
    this.cancel(event);
    return durationMs !== session.durationMs ? durationMs : undefined;
  }

  cancel(event: PointerEvent): void {
    if (event.pointerId !== this.session?.pointer) return;
    this.session = null;
    this.draft.set(null);
  }

  private atPosition(session: DragSession, event: PointerEvent): number {
    return fitTimelineDuration(
      clipDragDuration(
        session.durationMs,
        session.startMs,
        (event.clientX - session.origin) * session.msPerPixel,
        session.gridMs,
        event.altKey,
      ),
      session.bounds,
    );
  }
}
