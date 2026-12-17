import { effectWarning } from './effect-feedback.view-model';
import { cueSummary } from './cue-summary.view-model';
import { EffectTrigger } from '../../domain/models/effect-program.model';

describe('Consumable feedback', () => {
  it('flags ineffective values without treating a silent track or instant timer reduction as mistakes', () => {
    const echo = { op: 'audio.echo', durationMs: 8000 };
    expect(effectWarning({ ...echo, params: { delayMs: 1, mix: 0.5 } })).toBe('shortEcho');
    expect(effectWarning({ ...echo, durationMs: 100, params: { delayMs: 350, mix: 0.5 } })).toBe(
      'echoOutside',
    );
    expect(effectWarning({ ...echo, params: { delayMs: 350, mix: 0 } })).toBe('neutral');
    expect(effectWarning({ op: 'poster.blur', durationMs: 8000, params: { value: 0 } })).toBe(
      'neutral',
    );
    expect(effectWarning({ op: 'audio.gain', durationMs: 8000, params: { value: 0 } })).toBeNull();
    expect(
      effectWarning({ op: 'timer.shorten', durationMs: 0, params: { byMs: 1000 } }),
    ).toBeNull();
  });
  it('distinguishes an explicit negative condition from an unset one and preserves a zero threshold', () => {
    const summary = cueSummary(
      {
        trigger: EffectTrigger.Hint,
        atMs: 1250,
        when: { hintType: 'frame', hasPosters: false, remainingAtMostMs: 0 },
      },
      (ms) => String(ms / 1000),
      (key, args) => [key, ...Object.values(args ?? {})].join(' '),
    );
    expect(summary).toBe(
      'guide.onHintType values.frame · guide.after 1.25 · guide.noPosters · guide.remaining 0',
    );
  });
});
