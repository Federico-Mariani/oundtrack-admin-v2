import { insertTimelineStep, TimelineKind, timelineEntryAt } from '../forms/effect-timeline.form';
import { effectTimelineView } from './effect-timeline.view-model';
import { firstOrderPath, timelineOrder } from './timeline-order.view-model';

describe('Effect order', () => {
  const echo = { op: 'audio.echo', durationMs: 2000 };
  const blur = { op: 'poster.blur', durationMs: 5000 };
  const root = { sequence: [{ parallel: [echo, blur] }] };
  it('shows the actual group and both durations under a single-child wrapper', () => {
    const clips = effectTimelineView(root, 500).clips;
    const order = timelineOrder(
      root,
      firstOrderPath(root),
      new Map(clips.map((clip) => [clip.key, clip])),
    );
    expect(order.sequence).toBe(7000);
    expect(order.parallel).toBe(5000);
    expect(order.rows.map((row) => [row.start, row.duration])).toEqual([
      [500, 2000],
      [500, 5000],
    ]);
  });

  it('inserts immediately after one parallel effect without waiting for the others', () => {
    const step = { waitMs: 500 };
    const updated = insertTimelineStep(root, [0, 0], step, TimelineKind.Sequence)!;
    expect(timelineEntryAt(updated.timeline, updated.path)).toBe(step);
    expect(updated.timeline).toEqual({
      sequence: [{ parallel: [{ sequence: [echo, step] }, blur] }],
    });
    expect(effectTimelineView(updated.timeline, 0).end).toBe(5000);
  });

  it('inserts into an existing sequence without nesting or losing the following steps', () => {
    const step = { waitMs: 500 };
    const updated = insertTimelineStep(
      { sequence: [echo, blur] },
      [0],
      step,
      TimelineKind.Sequence,
    )!;
    expect(updated.timeline).toEqual({ sequence: [echo, step, blur] });
    expect(updated.path).toEqual([1]);
    expect(insertTimelineStep(root, [0], step, TimelineKind.Sequence)).toBeUndefined();
  });
});
