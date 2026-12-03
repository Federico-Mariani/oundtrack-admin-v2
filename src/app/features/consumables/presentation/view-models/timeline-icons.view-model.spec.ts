import { EffectTrigger } from '../../domain/models/effect-program.model';
import { effectIcon, timelineEventIcon } from './timeline-icons.view-model';

describe('Timeline icons', () => {
  it('distinguishes defense, audio, timer, and answer operations', () => {
    expect(
      new Set(
        ['defense.protect', 'audio.speed', 'timer.hideDigits', 'choices.shuffle'].map(effectIcon),
      ).size,
    ).toBe(4);
  });

  it('uses the effect icon for one family and a stack for mixed effects', () => {
    const audio = { op: 'audio.speed' };
    const timer = { op: 'timer.hideDigits' };
    const cue = { trigger: EffectTrigger.Round };
    expect(timelineEventIcon({ ...cue, timeline: { parallel: [audio, audio] } })).toBe(
      effectIcon('audio.speed'),
    );
    expect(timelineEventIcon({ ...cue, timeline: { sequence: [audio, timer] } })).toBe(
      'lucideLayers',
    );
    expect(timelineEventIcon({ trigger: EffectTrigger.Hint })).toBe('lucideLightbulb');
  });
});
