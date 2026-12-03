import {
  lucideClock,
  lucideHourglass,
  lucideImage,
  lucideLayers,
  lucideLightbulb,
  lucideListChecks,
  lucideMusic2,
  lucidePlay,
  lucideShield,
  lucideSparkles,
  lucideSwords,
} from '@ng-icons/lucide';
import { EffectTrigger, type ProgramObject } from '../../domain/models/effect-program.model';
import { timelineChildren, timelineNode, TimelineKind } from '../forms/effect-timeline.form';

export const timelineIcons = {
  lucideClock,
  lucideHourglass,
  lucideImage,
  lucideLayers,
  lucideLightbulb,
  lucideListChecks,
  lucideMusic2,
  lucidePlay,
  lucideShield,
  lucideSparkles,
  lucideSwords,
};

type TimelineIcon = keyof typeof timelineIcons;

const operationIcons = new Map<string, TimelineIcon>([
  ['audio', 'lucideMusic2'],
  ['poster', 'lucideImage'],
  ['hints', 'lucideLightbulb'],
  ['timer', 'lucideClock'],
  ['choices', 'lucideListChecks'],
  ['defense', 'lucideShield'],
  [TimelineKind.Wait, 'lucideHourglass'],
  [TimelineKind.Parallel, 'lucideLayers'],
  [TimelineKind.Sequence, 'lucideLayers'],
]);

export function effectIcon(operation: string): TimelineIcon {
  return operationIcons.get(operation.split('.')[0]) ?? 'lucideSparkles';
}

export function timelineEventIcon(cue: ProgramObject): TimelineIcon {
  const icons = new Set<TimelineIcon>();
  const pending = [timelineNode(cue['timeline'])];
  for (let visited = 0; visited < 508 && pending.length; visited++) {
    const node = pending.pop();
    if (!node) break;
    const op = node['op'];
    if (typeof op === 'string') icons.add(effectIcon(op));
    else if (Object.hasOwn(node, TimelineKind.Wait)) icons.add(effectIcon(TimelineKind.Wait));
    else pending.push(...timelineChildren(node).slice(0, 508 - pending.length));
    if (icons.size > 1) return 'lucideLayers';
  }
  return (
    icons.values().next().value ??
    (cue['trigger'] === EffectTrigger.Hint
      ? 'lucideLightbulb'
      : cue['trigger'] === EffectTrigger.Assignment
        ? 'lucideSwords'
        : 'lucidePlay')
  );
}
