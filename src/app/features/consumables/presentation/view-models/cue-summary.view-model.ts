import { EffectTrigger, type ProgramObject } from '../../domain/models/effect-program.model';
import { numberOrZero, timelineNode } from '../forms/effect-timeline.form';

export function cueSummary(
  cue: ProgramObject,
  seconds: (ms: number) => string,
  t: (key: string, params?: Record<string, string>) => string,
): string {
  const trigger = cue['trigger'];
  if (trigger === EffectTrigger.Assignment) return t('guide.assignment');
  const when = timelineNode(cue['when']);
  const hint = when['hintType'];
  const remaining = when['remainingAtMostMs'];
  const offset = numberOrZero(cue['atMs']);
  const start =
    trigger === EffectTrigger.Hint
      ? typeof hint === 'string'
        ? t('guide.onHintType', { hint: t('values.' + hint) })
        : t('guide.hint')
      : t('guide.round');
  const parts = [start];
  if (offset > 0) parts.push(t('guide.after', { seconds: seconds(offset) }));
  if (typeof when['hasPosters'] === 'boolean')
    parts.push(t(when['hasPosters'] ? 'guide.posters' : 'guide.noPosters'));
  if (typeof when['hasHints'] === 'boolean')
    parts.push(t(when['hasHints'] ? 'guide.hints' : 'guide.noHints'));
  if (typeof remaining === 'number')
    parts.push(t('guide.remaining', { seconds: seconds(remaining) }));
  return parts.join(' · ');
}
