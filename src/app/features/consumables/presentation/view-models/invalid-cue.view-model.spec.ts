import { EffectTrigger, type ProgramObject } from '../../domain/models/effect-program.model';
import { definitionFixture, programFixture } from '../../testing/catalog.fixtures';
import { firstInvalidCue, invalidTimelinePanel } from './invalid-cue.view-model';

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
  it('reveals only the settings that can resolve the error', () => {
    const program = programFixture();
    const definition = definitionFixture();
    expect(invalidTimelinePanel({ ...program, priority: NaN }, definition, 0)).toBe('program');
    const invalidOffset = { ...program, cues: [{ ...program.cues[0], atMs: -1 }] };
    expect(invalidTimelinePanel(invalidOffset, definition, 0)).toBe('trigger');
    expect(invalidTimelinePanel(program, definition, 0)).toBe('structure');
    expect(invalidTimelinePanel(program, definition, -1)).toBeNull();
  });
});
