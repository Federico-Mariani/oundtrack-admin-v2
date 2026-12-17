import { EffectOperation } from '../forms/effect-defaults.form';
import { numberOrZero, timelineNode, TimelineKind } from '../forms/effect-timeline.form';
import type { ProgramObject } from '../../domain/models/effect-program.model';

const neutralAtZero = new Set<string>([
  EffectOperation.Blur,
  EffectOperation.ImageBlur,
  EffectOperation.Desaturate,
  EffectOperation.Pitch,
]);
const neutralAtOne = new Set<string>([
  EffectOperation.Gain,
  EffectOperation.Speed,
  EffectOperation.Opacity,
  EffectOperation.IconOpacity,
]);

export function effectWarning(node: ProgramObject): string | null {
  const op = node['op'];
  if (typeof op !== 'string') return null;
  const params = timelineNode(node['params']);
  const duration = node['durationMs'];
  if (op === EffectOperation.Shorten)
    return (params['byMs'] ?? node['byMs']) === 0 ? 'neutral' : null;
  if (duration === 0) return 'zeroDuration';
  if (
    (neutralAtZero.has(op) && params['value'] === 0) ||
    (neutralAtOne.has(op) && params['value'] === 1) ||
    (op === EffectOperation.Tremolo && params['depth'] === 0) ||
    (op === EffectOperation.Echo && params['mix'] === 0)
  )
    return 'neutral';
  if (op === EffectOperation.Echo) {
    const delay = numberOrZero(params['delayMs']);
    if (delay >= numberOrZero(duration)) return 'echoOutside';
    if (delay < 40) return 'shortEcho';
  }
  if (
    op === EffectOperation.Blackout &&
    typeof duration === 'number' &&
    numberOrZero(params['unlockAfterMs']) >= duration
  )
    return 'blackout';
  return null;
}

export function translatedOperation(
  operation: string,
  t: (key: string) => string,
  group?: string,
): string {
  if (group) return t('protectedGroup') + ' · ' + t('values.' + group);
  if (!operation || operation === TimelineKind.Wait) return t('wait');
  if (operation === TimelineKind.Sequence || operation === TimelineKind.Parallel)
    return t(operation);
  const key = 'operations.' + operation.replace('.', '_');
  const label = t(key);
  return label === key || label.endsWith('.' + key) ? operation : label;
}
