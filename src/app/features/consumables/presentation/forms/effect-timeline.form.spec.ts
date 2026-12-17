import { EffectTrigger, type ProgramObject } from '../../domain/models/effect-program.model';
import { programIssue } from '../../domain/policies/effect-program-validation.policy';
import { definitionFixture, programFixture } from '../../testing/catalog.fixtures';
import {
  addParallelStep,
  appendTimelineStep,
  changeTimelineTrigger,
  editTimeline,
  moveTimelineEntry,
  newTimelineNode,
  parseTimelineNumber,
  removeTimelineStep,
  requiresTriggerConfirmation,
  timelineChoices,
  timelineLength,
  timelineEntryAt,
} from './effect-timeline.form';

describe('Composable effect authoring', () => {
  const definition = definitionFixture();
  const cues = (timeline: ProgramObject) => ({
    ...programFixture(),
    cues: [{ trigger: EffectTrigger.Round, timeline }],
  });
  const filter = { op: 'audio.lowPass', durationMs: 3000, params: { value: 700 } };

  it('resolves all 29 operations and uses different parameters for playback and assignment', () => {
    expect(definition.operations).toHaveLength(29);
    expect(timelineChoices(definition, EffectTrigger.Round, 'attack')).toHaveLength(27);
    expect(timelineChoices(definition, EffectTrigger.Assignment, 'attack')).toHaveLength(3);
    expect(timelineChoices(definition, EffectTrigger.Assignment, 'defense')).toHaveLength(5);
    expect(newTimelineNode(definition, EffectTrigger.Round, 'timer.shorten')).toEqual({
      op: 'timer.shorten',
      durationMs: 0,
      params: { byMs: 2000 },
    });
    expect(newTimelineNode(definition, EffectTrigger.Assignment, 'timer.shorten')).toEqual({
      op: 'timer.shorten',
      byMs: 2000,
    });
  });
  it('creates usable defaults in every discovered variant without inventing a counter target', () => {
    for (const trigger of Object.values(EffectTrigger)) {
      for (const { id } of timelineChoices(definition, trigger, 'defense')) {
        const node = newTimelineNode(definition, trigger, id);
        const timeline =
          id === 'defense.clearAssignment' ? { ...node, targetCode: 'opponent_item' } : node;
        expect(
          programIssue(
            { ...programFixture(), category: 'defense', cues: [{ trigger, timeline }] },
            definition,
          ),
          id,
        ).toBeNull();
      }
    }
  });

  it('starts a new effect with the selected nested step and waits for the longest branch', () => {
    const echo = newTimelineNode(definition, EffectTrigger.Round, 'audio.echo');
    expect(echo).toMatchObject({
      durationMs: 8000,
      params: { feedback: 0.6, delayMs: 350, mix: 0.5 },
    });
    const original = { sequence: [{ waitMs: 250 }, filter, { waitMs: 500 }] };
    const next = addParallelStep(original, [1], echo)!;
    expect(next.path).toEqual([1, 1]);
    expect(timelineEntryAt(next.timeline, next.path)).toEqual(echo);
    expect(timelineLength(next.timeline)).toBe(8750);
    const blur = newTimelineNode(definition, EffectTrigger.Round, 'poster.blur');
    expect(blur).toMatchObject({ durationMs: 8000, params: { value: 0.85 } });
    const third = addParallelStep(next.timeline, [1, 0], blur)!;
    expect(third.timeline).toEqual({
      sequence: [{ waitMs: 250 }, { parallel: [filter, echo, blur] }, { waitMs: 500 }],
    });
    expect(timelineLength(original)).toBe(3750);
    expect(addParallelStep(original, [8], blur)).toBeUndefined();
    expect(addParallelStep(filter, [], blur)?.path).toEqual([1]);
  });

  it('edits and reorders nested groups without replacing siblings', () => {
    const original: ProgramObject = {
      sequence: [{ waitMs: 250 }, { parallel: [filter, { waitMs: 1600 }] }],
    };
    const next = editTimeline(original, [1, 0], (node) => ({ ...node, durationMs: 1200 }));
    expect(timelineLength(original)).toBe(3250);
    expect(timelineLength(next)).toBe(1850);
    expect(moveTimelineEntry([1, 2, 3], 1, -1)).toEqual([2, 1, 3]);
    expect(moveTimelineEntry([1, 2, 3], 0, -1)).toEqual([1, 2, 3]);
    expect(programIssue(cues(next), definition)).toBeNull();
  });
  it('removes just the requested nested clip, or empties a single-clip cue', () => {
    const original: ProgramObject = { sequence: [{ parallel: [filter, { waitMs: 200 }] }] };
    expect(removeTimelineStep(original, [0, 0])).toEqual({
      sequence: [{ parallel: [{ waitMs: 200 }] }],
    });
    expect(removeTimelineStep(original, [0, 2])).toBe(original);
    expect(removeTimelineStep(filter, [])).toEqual({ sequence: [] });
  });

  it('appends a step without flattening an existing parallel group', () => {
    const original: ProgramObject = { parallel: [filter, { waitMs: 100 }] };
    const next = appendTimelineStep(original, { waitMs: 300 });
    expect(next.timeline).toEqual({ sequence: [original, { waitMs: 300 }] });
    expect(timelineEntryAt(next.timeline, next.path)).toEqual({ waitMs: 300 });
    expect(timelineEntryAt(next.timeline, [0, 0])).toBe(filter);
    expect(timelineEntryAt(next.timeline, [0, 8])).toBeUndefined();
  });

  it('inserts the first step into a blank cue and appends to existing sequences', () => {
    const initial = appendTimelineStep({}, filter);
    expect(initial.path).toEqual([0]);
    const next = appendTimelineStep(initial.timeline, filter);
    expect(next.path).toEqual([1]);
    expect(timelineEntryAt(next.timeline, [1])).toBe(filter);
    expect(timelineLength(next.timeline)).toBe(6000);
  });

  it('removes only the inapplicable hint condition when changing playback triggers', () => {
    const initial = {
      trigger: EffectTrigger.Hint,
      timeline: filter,
      atMs: 250,
      when: { hasPosters: false, hintType: 'year' },
    };
    expect(changeTimelineTrigger(definition, initial, EffectTrigger.Round, 'attack')).toEqual({
      trigger: EffectTrigger.Round,
      timeline: filter,
      atMs: 250,
      when: { hasPosters: false },
    });
    expect(changeTimelineTrigger(definition, initial, EffectTrigger.Assignment, 'attack')).toEqual({
      trigger: EffectTrigger.Assignment,
      timeline: { op: 'choices.shuffle' },
    });
  });
  it('requires confirmation only when changing activation would discard draft data', () => {
    const hint = {
      trigger: EffectTrigger.Hint,
      timeline: filter,
      atMs: 200,
      when: { hintType: 'actor' },
    };
    expect(requiresTriggerConfirmation(hint, EffectTrigger.Round)).toBe(true);
    expect(requiresTriggerConfirmation(hint, EffectTrigger.Assignment)).toBe(true);
    expect(requiresTriggerConfirmation(hint, EffectTrigger.Hint)).toBe(false);
    expect(changeTimelineTrigger(definition, hint, EffectTrigger.Hint, 'attack')).toBe(hint);
    expect(requiresTriggerConfirmation({ ...hint, when: {} }, EffectTrigger.Round)).toBe(false);
    expect(
      requiresTriggerConfirmation(
        { trigger: EffectTrigger.Round, timeline: { sequence: [] } },
        EffectTrigger.Assignment,
      ),
    ).toBe(false);
    expect(
      requiresTriggerConfirmation(
        { trigger: EffectTrigger.Assignment, timeline: { op: 'choices.shuffle' } },
        EffectTrigger.Round,
      ),
    ).toBe(true);
  });

  it('accepts both decimal separators without silently coercing invalid input', () => {
    expect(parseTimelineNumber('0,75')).toBe(0.75);
    expect(parseTimelineNumber(' 0.75 ')).toBe(0.75);
    expect(parseTimelineNumber('-,5')).toBe(-0.5);
    expect(parseTimelineNumber('0,')).toBe('0,');
    expect(parseTimelineNumber('')).toBe('');
    expect(parseTimelineNumber('1,2.3')).toBe('1,2.3');
  });

  it('enforces schema parameter types, unique arrays and trigger restrictions', () => {
    const mask = {
      op: 'hints.maskWords',
      durationMs: 1000,
      params: { hintType: 'plot', wordIndexes: [1, 4] },
    };
    expect(programIssue(cues(mask), definition)).toBeNull();
    expect(
      programIssue(
        cues({ ...mask, params: { hintType: 'plot', wordIndexes: [1, 1] } }),
        definition,
      ),
    ).toBe('invalidProgram');
    expect(programIssue(cues({ ...filter, params: { value: 9 } }), definition)).toBe(
      'invalidProgram',
    );
    expect(
      programIssue(
        {
          ...programFixture(),
          cues: [
            {
              trigger: EffectTrigger.Assignment,
              timeline: { op: 'defense.shieldNext' },
            },
          ],
        },
        definition,
      ),
    ).toBe('defenseAssignment');
  });
  it('preserves the server depth boundary and rejects overflow and wait-only programs', () => {
    let timeline: ProgramObject = filter;
    for (let depth = 1; depth < 32; depth++) timeline = { sequence: [timeline] };
    expect(programIssue(cues(timeline), definition)).toBeNull();
    expect(programIssue(cues({ sequence: [timeline] }), definition)).toBe('programBudget');
    expect(
      programIssue(cues({ sequence: [{ waitMs: 9_007_199_254_740 }, filter] }), definition),
    ).toBe('timelineOverflow');
    expect(programIssue(cues({ waitMs: 1000 }), definition)).toBe('emptyProgram');
    expect(
      programIssue(cues({ sequence: Array.from({ length: 506 }, () => filter) }), definition),
    ).toBe('programBudget');
  });
});
