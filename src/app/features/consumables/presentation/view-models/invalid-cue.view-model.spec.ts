import { EffectTrigger, type ProgramObject } from '../../domain/models/effect-program.model';
import { definitionFixture, programFixture } from '../../testing/catalog.fixtures';
import { firstInvalidCue } from './invalid-cue.view-model';

describe('Timeline validation navigation', () => {
  it('distinguishes a valid wait-only cue from a missing timeline node', () => {
    const program = programFixture();
    const cues: Array<ProgramObject> = [
      { trigger: EffectTrigger.Round, timeline: { waitMs: 200 } },
      ...program.cues,
      { trigger: EffectTrigger.Hint, timeline: {} },
    ];
    expect(firstInvalidCue({ ...program, cues }, definitionFixture())).toBe(2);
  });
});
