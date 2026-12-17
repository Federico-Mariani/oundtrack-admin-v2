import { EffectOperation } from '../forms/effect-defaults.form';
import {
  type RehearsalFrame,
  sampleNumber,
  sampleParameters,
  revealedSteps,
} from './effect-rehearsal.view-model';

interface ArtworkPreview {
  readonly columns: number;
  readonly opacity: number;
  readonly filter: string;
  readonly origin: string;
  readonly transform: string;
  readonly reveal: number;
  readonly grid: string;
  readonly covered: ReadonlyArray<boolean>;
}

export function previewArtwork(
  { effects, elapsed }: RehearsalFrame,
  hint: boolean,
): ArtworkPreview {
  const parameters = (operation: string) => sampleParameters(effects.get(operation));
  const amount = (op: string, base = 0) => sampleNumber(parameters(op)['value'], 0, 1, base);
  const blur = amount(hint ? EffectOperation.ImageBlur : EffectOperation.Blur);
  const crop = parameters(hint ? EffectOperation.ActorCrop : EffectOperation.Crop);
  const zoom = sampleNumber(crop['zoom'], 1, 32);
  const anchor = (axis: string) => String(100 * sampleNumber(crop[axis], 0, 1, 0.5)) + '%';
  const columns =
    !hint && effects.has(EffectOperation.Pixelate)
      ? Math.round(sampleNumber(parameters(EffectOperation.Pixelate)['columns'], 1, 256))
      : 360;
  const steps = Math.round(sampleNumber(parameters(EffectOperation.Reveal)['steps'], 2, 64));
  const reveal = hint
    ? 1
    : revealedSteps(effects.get(EffectOperation.Reveal), elapsed, steps) / steps;
  const tile = hint ? effects.get(EffectOperation.FrameTiles) : undefined;
  const grid = sampleParameters(tile);
  const across = Math.round(sampleNumber(grid['columns'], 1, 8));
  const count = across * Math.round(sampleNumber(grid['rows'], 1, 8));
  const visible = revealedSteps(tile, elapsed, count);
  const covered = Array.from<boolean>({ length: count }).fill(true);
  const indexes = Array.from({ length: count }, (_, i) => i);
  const color = (i: number) => (Math.floor(i / across) + (i % across)) % 2;
  for (const index of indexes.sort((a, b) => color(a) - color(b)).slice(0, visible))
    covered[index] = false;
  return {
    columns,
    opacity: hint ? 1 : amount(EffectOperation.Opacity, 1),
    filter:
      'blur(' +
      String(blur * 16) +
      'px) grayscale(' +
      String(hint ? 0 : amount(EffectOperation.Desaturate)) +
      ')',
    origin: anchor('x') + ' ' + anchor('y'),
    transform:
      'scale(' +
      String(zoom) +
      ')' +
      (!hint && effects.has(EffectOperation.Mirror) ? ' scaleX(-1)' : ''),
    reveal,
    grid: 'repeat(' + String(across) + ',minmax(0,1fr))',
    covered: visible === count ? [] : covered,
  };
}
