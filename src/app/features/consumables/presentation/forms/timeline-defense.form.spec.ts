import { EffectCategory, EffectTrigger } from '../../domain/models/effect-program.model';
import { programIssue } from '../../domain/policies/effect-program-validation.policy';
import { definitionFixture, programFixture } from '../../testing/catalog.fixtures';
import { appendTimelineStep, timelineLength } from './effect-timeline.form';
import {
  DefenseOperation,
  nextAttackShieldCues,
  timedGroupProtection,
} from './timeline-defense.form';

describe('Defense authoring shortcuts', () => {
  const definition = definitionFixture();
  const defense = { ...programFixture(), category: EffectCategory.Defense };
  const blank = { trigger: EffectTrigger.Round, timeline: { sequence: [] } };

  it('creates a schema-valid parallel clip for each timed protection group', () => {
    const group = timedGroupProtection(definition, EffectTrigger.Round, defense.category)!;
    expect(group).toEqual({
      parallel: ['audio', 'poster', 'hints', 'timer'].map((group) => ({
        op: DefenseOperation.Protect,
        durationMs: 1000,
        params: { group },
      })),
    });
    const { timeline } = appendTimelineStep({ waitMs: 500 }, group);
    expect(timelineLength(timeline)).toBe(1500);
    expect(programIssue({ ...defense, cues: [{ ...blank, timeline }] }, definition)).toBeNull();
    expect(
      timedGroupProtection(definition, EffectTrigger.Round, EffectCategory.Attack),
    ).toBeUndefined();
    expect(
      timedGroupProtection(definition, EffectTrigger.Assignment, defense.category),
    ).toBeUndefined();
  });

  it('turns the untouched placeholder into a valid standalone next-attack shield', () => {
    const result = nextAttackShieldCues(definition, { ...defense, cues: [blank] }, 0)!;
    expect(result).toEqual({
      index: 0,
      cues: [{ trigger: EffectTrigger.Assignment, timeline: { op: DefenseOperation.ShieldNext } }],
    });
    expect(programIssue({ ...defense, cues: result.cues }, definition)).toBeNull();
  });

  it('keeps an existing playback event, avoids duplicate shields and excludes attacks', () => {
    const timeline = timedGroupProtection(definition, EffectTrigger.Round, defense.category)!;
    const existing = { ...blank, timeline };
    const result = nextAttackShieldCues(definition, { ...defense, cues: [existing] }, 0)!;
    expect(result.index).toBe(1);
    expect(result.cues[0]).toBe(existing);
    expect(programIssue({ ...defense, cues: result.cues }, definition)).toBeNull();
    expect(nextAttackShieldCues(definition, { ...defense, cues: result.cues }, 0)).toBeUndefined();
    expect(
      nextAttackShieldCues(definition, { ...programFixture(), cues: [blank] }, 0),
    ).toBeUndefined();
  });
});
