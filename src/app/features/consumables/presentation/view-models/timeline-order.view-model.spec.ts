import { insertTimelineStep, TimelineKind, timelineEntryAt } from '../forms/effect-timeline.form';
import { effectTimelineView } from './effect-timeline.view-model';

describe('Effect order', () => {
  const echo = { op: 'audio.echo', durationMs: 2000 };
  const blur = { op: 'poster.blur', durationMs: 5000 };
  const root = { sequence: [{ parallel: [echo, blur] }] };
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
