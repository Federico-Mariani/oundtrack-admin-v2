import { EffectOperation } from '../forms/effect-defaults.form';
import { type RehearsalFrame, sampleParameters, sampleNumber } from './effect-rehearsal.view-model';

export interface PreviewMix {
  readonly gain: number;
  readonly speed: number;
  readonly pitch: number;
  readonly lowPass: number | null;
  readonly highPass: number | null;
  readonly telephone: boolean;
  readonly echo: {
    readonly key: string;
    readonly delay: number;
    readonly feedback: number;
    readonly mix: number;
  } | null;
}

export function previewMix({ effects, elapsed }: RehearsalFrame): PreviewMix {
  const amount = (op: string) => sampleParameters(effects.get(op))['value'];
  const tremolo = effects.get(EffectOperation.Tremolo);
  const { depth, periodMs } = sampleParameters(tremolo);
  const phase =
    (2 * Math.PI * (elapsed - (tremolo?.start ?? 0))) / Math.max(100, Number(periodMs) || 100);
  const echo = effects.get(EffectOperation.Echo);
  const { delayMs, feedback, mix } = sampleParameters(echo);
  return {
    gain:
      sampleNumber(amount(EffectOperation.Gain), 0, 1, 1) *
      (1 - (sampleNumber(depth, 0, 1) * (1 - Math.cos(phase))) / 2),
    pitch: sampleNumber(amount(EffectOperation.Pitch), -12, 12, 0),
    speed: sampleNumber(amount(EffectOperation.Speed), 0.1, 8, 1),
    lowPass: effects.has(EffectOperation.LowPass)
      ? sampleNumber(amount(EffectOperation.LowPass), 10, 8000, 700)
      : null,
    highPass: effects.has(EffectOperation.HighPass)
      ? sampleNumber(amount(EffectOperation.HighPass), 10, 8000, 1800)
      : null,
    telephone: effects.has(EffectOperation.Telephone),
    echo: echo
      ? {
          key: echo.key,
          delay: sampleNumber(delayMs, 1, 3000) / 1000,
          feedback: sampleNumber(feedback, 0.001, 0.99),
          mix: sampleNumber(mix, 0, 1),
        }
      : null,
  };
}
