import type { EffectTimelineViewModel } from './effect-timeline.view-model';

export const MAX_CANVAS_PX = 4_000_000;
export const END_SPACE_PX = 64;
export const DEFAULT_PIXELS_PER_SECOND = 240;
export const MAX_PIXELS_PER_SECOND = 48_000;

export interface TimelineScale {
  readonly pixelsPerMs: number;
  readonly width: number;
  readonly gridMs: number;
  readonly labelMs: number;
  readonly majorMs: number;
}

export function timelineScale(end: number, viewport: number, zoom: number | null): TimelineScale {
  const available = Math.max(1, viewport - END_SPACE_PX);
  const duration = Math.max(1, end);
  const fit = available / duration;
  const pixelsPerMs = Math.min(
    (MAX_CANVAS_PX - END_SPACE_PX) / duration,
    MAX_PIXELS_PER_SECOND / 1000,
    zoom === null ? fit : zoom / 1000,
  );
  const width =
    zoom === null ? viewport : Math.max(viewport, Math.ceil(end * pixelsPerMs) + END_SPACE_PX);
  const target = Math.max(1, (end >= 1_000_000 ? 88 : end >= 100_000 ? 72 : 54) / pixelsPerMs);
  const magnitude = 10 ** Math.floor(Math.log10(target));
  const factor =
    [1, 2, 2.5, 5, 10].find(
      (value) => Number.isInteger(value * magnitude) && value * magnitude >= target,
    ) ?? 10;
  const labelMs = factor * magnitude;
  const majorMs = labelMs * (factor === 2.5 ? 4 : 5);
  const gridMs = labelMs % 5 === 0 ? labelMs / 5 : labelMs % 2 === 0 ? labelMs / 2 : labelMs;
  return { pixelsPerMs, width, gridMs, labelMs, majorMs };
}

export interface RulerTick {
  readonly ms: number;
  readonly left: number;
  readonly major: boolean;
  readonly labeled: boolean;
}

export function visibleTicks(
  scale: TimelineScale,
  scroll: number,
  viewport: number,
): ReadonlyArray<RulerTick> {
  const { pixelsPerMs, gridMs, labelMs, majorMs, width } = scale;
  const step = gridMs * pixelsPerMs;
  const first = Math.max(0, Math.floor((scroll - 160) / step));
  const last = Math.floor(Math.min(width, scroll + viewport + 160) / step);
  return Array.from({ length: Math.max(0, last - first + 1) }, (_, index) => {
    const ms = (index + first) * gridMs;
    return { ms, left: ms * pixelsPerMs, major: ms % majorMs === 0, labeled: ms % labelMs === 0 };
  });
}

const MARKER_SIZE = 36;
const TRACK_HEIGHT = 64;

interface MarkerLayout {
  readonly markerTops: ReadonlyMap<string, number>;
  readonly timedTop: number;
  readonly markerSize: number;
  readonly trackHeight: number;
}

export function markerLayout(
  view: EffectTimelineViewModel | undefined,
  pixelsPerMs: number,
): MarkerLayout {
  const markerTops = new Map<string, number>();
  let layers = 0;
  let timed = false;
  for (const rail of view?.rails ?? []) {
    const ends: Array<number> = [];
    for (const clip of rail) {
      if (clip.end > clip.start) {
        timed = true;
        continue;
      }
      const left = clip.start * pixelsPerMs;
      const available = ends.findIndex((right) => right <= left);
      const layer = available < 0 ? ends.length : available;
      ends[layer] = left + MARKER_SIZE;
      markerTops.set(clip.key, layer * MARKER_SIZE);
    }
    layers = Math.max(layers, ends.length);
  }
  const timedTop = layers * MARKER_SIZE;
  return {
    markerTops,
    timedTop,
    markerSize: MARKER_SIZE,
    trackHeight: timedTop + (timed ? TRACK_HEIGHT : 0),
  };
}
