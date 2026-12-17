import { effectTimelineView } from './effect-timeline.view-model';
import {
  markerLayout,
  DEFAULT_PIXELS_PER_SECOND,
  MAX_CANVAS_PX,
  MAX_PIXELS_PER_SECOND,
  timelineScale,
  visibleTicks,
} from './timeline-scale.view-model';

describe('Timeline time scale', () => {
  it('keeps the same pixels per second on desktop and mobile, and labels quarter seconds', () => {
    const mobile = timelineScale(5000, 212, DEFAULT_PIXELS_PER_SECOND);
    const desktop = timelineScale(5000, 584, DEFAULT_PIXELS_PER_SECOND);
    expect(mobile.width).toBeGreaterThan(584);
    expect(mobile.pixelsPerMs).toBe(desktop.pixelsPerMs);
    const labels = visibleTicks(desktop, 0, 584).filter((tick) => tick.labeled);
    expect(labels.slice(0, 5).map((tick) => tick.ms)).toEqual([0, 250, 500, 750, 1000]);
    expect(labels[4].major).toBe(true);
    expect(labels[4].left - labels[2].left).toBe(120);
  });

  it('makes simultaneous markers selectable without giving them any duration', () => {
    const instant = { op: 'timer.shorten', durationMs: 0 };
    const view = effectTimelineView(
      { sequence: [instant, instant, { op: 'poster.blur', durationMs: 500 }, instant] },
      0,
    );
    const layout = markerLayout(view, 0.24);
    expect(view.end).toBe(500);
    expect(layout.markerTops.get('0')).not.toBe(layout.markerTops.get('1'));
    expect(layout.markerTops.get('3')).toBe(layout.markerTops.get('0'));
    expect(layout.timedTop).toBeGreaterThan(layout.markerTops.get('1')!);
  });

  it('fits a complete event and limits ruler work to the visible window at extreme zoom', () => {
    const fit = timelineScale(7500, 390, null);
    expect(fit.width).toBe(390);
    const zoom = timelineScale(600000, 390, MAX_PIXELS_PER_SECOND);
    expect(zoom.width).toBeLessThanOrEqual(MAX_CANVAS_PX);
    const ticks = visibleTicks(zoom, 2800000, 390);
    expect(ticks.length).toBeLessThan(110);
    expect(ticks[0].left).toBeLessThanOrEqual(2800000);
    expect(ticks.at(-1)?.left).toBeGreaterThanOrEqual(2800390);
  });
});
