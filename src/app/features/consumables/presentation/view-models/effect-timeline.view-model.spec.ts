import { describe, expect, it } from 'vitest';
import {
  effectTimelineView,
  TimelineClipKind,
  timelinePathKey,
} from './effect-timeline.view-model';

describe('effect timeline preview', () => {
  it('lays overlapping branches out separately and starts the next step after the longest branch', () => {
    const view = effectTimelineView(
      {
        sequence: [
          { waitMs: 250 },
          {
            parallel: [
              { op: 'audio.lowPass', durationMs: 1000 },
              { op: 'poster.mirror', durationMs: 300 },
            ],
          },
          { op: 'timer.shorten', durationMs: 0 },
        ],
      },
      400,
    );
    expect(view.rails).toHaveLength(2);
    expect(view.concurrent).toBe(2);
    expect(view.rails.flat()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ key: '0', start: 400, end: 650, kind: TimelineClipKind.Wait }),
        expect.objectContaining({
          key: '1.0',
          start: 650,
          end: 1650,
          kind: TimelineClipKind.Effect,
        }),
        expect.objectContaining({ key: '1.1', start: 650, end: 950 }),
        expect.objectContaining({
          key: '2',
          start: 1650,
          end: 1650,
          kind: TimelineClipKind.Instant,
        }),
      ]),
    );
    expect(view.duration).toBeGreaterThanOrEqual(1650);
  });

  it('distinguishes identical clips and counts actual overlap, not rails, waits or touching endpoints', () => {
    const repeated = { op: 'poster.blur', durationMs: 50 };
    const view = effectTimelineView(
      { parallel: [{ waitMs: 7000 }, { sequence: [repeated, repeated] }] },
      10,
    );
    expect(view.rails.length).toBeGreaterThan(1);
    expect(view.concurrent).toBe(1);
    expect(view.clips.map((c) => [c.number, c.start])).toEqual([
      [1, 10],
      [2, 10],
      [3, 60],
    ]);
  });
  it('does not chart incomplete steps or negative draft timing', () => {
    expect(effectTimelineView({ sequence: [{}] }, -100).rails).toEqual([]);
    const view = effectTimelineView({ op: 'timer.shorten', durationMs: -10 }, NaN);
    expect(view.rails[0][0]).toMatchObject({ start: 0, end: 0, key: timelinePathKey([]) });
  });

  it('fits a zero-duration event even at the end of the drawing area', () => {
    const view = effectTimelineView({ op: 'timer.shorten', durationMs: 0 }, 4000);
    const clip = view.rails[0][0];
    expect(clip.left).toBeCloseTo((4000 / view.duration) * 100);
    expect(clip.width).toBeGreaterThanOrEqual(4);
    expect(clip.left + clip.width).toBeLessThanOrEqual(100);
  });
});
