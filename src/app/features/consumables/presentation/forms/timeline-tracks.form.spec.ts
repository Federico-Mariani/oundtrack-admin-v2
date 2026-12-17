import { EffectTrigger, type ProgramObject } from '../../domain/models/effect-program.model';
import { programIssue } from '../../domain/policies/effect-program-validation.policy';
import { definitionFixture, programFixture } from '../../testing/catalog.fixtures';
import { effectTimelineView } from '../view-models/effect-timeline.view-model';
import { removeTimelineStep, timelineEntryAt } from './effect-timeline.form';
import { moveTimelineClip, reorderTrackClip } from './timeline-tracks.form';

describe('Editing timed tracks', () => {
  const effects = Array.from({ length: 10 }, (_, i) => ({
    op: 'poster.blur',
    durationMs: 500,
    params: { value: (i + 1) / 10 },
  }));
  const offset = 350;
  const initial = effectTimelineView({ sequence: effects }, offset);
  const validate = (timeline: ProgramObject) => {
    expect(
      programIssue(
        {
          ...programFixture(),
          cues: [{ trigger: EffectTrigger.Round, timeline, atMs: offset }],
        },
        definitionFixture(),
      ),
    ).toBeNull();
  };

  it('creates a partially overlapping track and keeps the remaining starts after a save and reload', () => {
    const result = moveTimelineClip(initial, { key: '2', start: offset + 750, rail: 0 })!;
    validate(result.timeline);
    expect(timelineEntryAt(result.timeline, result.path)).toEqual(effects[2]);
    const next = effectTimelineView(
      JSON.parse(JSON.stringify(result.timeline)) as ProgramObject,
      offset,
    );
    expect(next.end).toBe(5350);
    expect(next.rails).toHaveLength(2);
    expect(next.concurrent).toBe(2);
    expect(next.clips.map((clip) => clip.start - offset)).toEqual([
      0, 500, 750, 1500, 2000, 2500, 3000, 3500, 4000, 4500,
    ]);
    expect(next.clips.map((clip) => clip.node)).toEqual(effects);
    expect(initial.rails[0][2].start).toBe(1350);
    const restored = moveTimelineClip(next, {
      key: next.rails[1][0].key,
      rail: 0,
      start: offset + 1000,
    })!;
    expect(restored.timeline).toEqual({ sequence: effects });
  });

  it('moves a clip above its track without changing when it plays and prunes the track on deletion', () => {
    const moved = moveTimelineClip(initial, { key: '1', start: 850, rail: -1 })!;
    const view = effectTimelineView(moved.timeline, offset);
    const clip = view.rails[0][0];
    expect(clip).toMatchObject({ node: effects[1], start: 850, end: 1350 });
    const remainder = removeTimelineStep(moved.timeline, clip.slot);
    validate(remainder);
    const next = effectTimelineView(remainder, offset);
    expect(next.rails).toHaveLength(1);
    expect(next.clips.map((item) => item.start)).toEqual(
      initial.clips.filter((item) => item.key !== '1').map((item) => item.start),
    );
  });

  it('swaps neighbors of different lengths without moving another branch or changing the total time', () => {
    const longer = { ...effects[2], durationMs: 1320 };
    const view = effectTimelineView(
      { parallel: [{ sequence: [effects[0], longer, effects[1]] }, effects[3]] },
      0,
    );
    const swap = reorderTrackClip(view, view.rails[0][0], 1)!;
    validate(swap.timeline);
    expect(timelineEntryAt(swap.timeline, swap.path)).toEqual(effects[0]);
    const next = effectTimelineView(swap.timeline, 0);
    expect(next.rails[0].map((clip) => clip.start)).toEqual([0, 1320, 1820]);
    expect(next.rails[1][0]).toMatchObject({ start: 0, node: effects[3] });
    expect(next.end).toBe(view.end);
    expect(reorderTrackClip(next, next.rails[0][0], -1)).toBeUndefined();
  });

  it('keeps millisecond timing on a nested event with a real wait and an instantaneous operation', () => {
    const timer = { op: 'timer.shorten', durationMs: 0, params: { byMs: 2000 } };
    const view = effectTimelineView(
      { sequence: [{ waitMs: 100 }, { parallel: [effects[0], effects[1]] }, timer] },
      offset,
    );
    const moved = moveTimelineClip(view, { key: '1.1', rail: 1, start: offset + 261 })!;
    validate(moved.timeline);
    const next = effectTimelineView(moved.timeline, offset);
    expect(next.clips.map((clip) => clip.start - offset)).toEqual([0, 100, 261, 600]);
    expect(next.clips[3].node).toEqual(timer);
    expect(next.end).toBe(offset + 761);
  });
});
