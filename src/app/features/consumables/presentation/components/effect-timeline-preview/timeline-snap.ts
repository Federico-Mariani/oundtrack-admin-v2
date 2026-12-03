export const RULER_SNAP_DIVISIONS = 16;

export function snapTimelinePosition(positionMs: number, gridMs: number): number {
  return Math.round(Math.round(positionMs / gridMs) * gridMs);
}

export function clipDragDuration(
  initialDurationMs: number,
  startMs: number,
  deltaMs: number,
  gridMs: number,
  precise: boolean,
): number {
  if (deltaMs === 0) return initialDurationMs;
  const durationMs = initialDurationMs + deltaMs;
  return precise ? durationMs : snapTimelinePosition(startMs + durationMs, gridMs) - startMs;
}
