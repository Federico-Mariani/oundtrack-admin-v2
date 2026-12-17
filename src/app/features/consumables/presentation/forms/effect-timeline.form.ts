import type {
  EffectDefinition,
  ProgramOperationVariant,
} from '../../domain/models/effect-definition.model';
import {
  EffectCategory,
  EffectTrigger,
  isProgramObject,
  type ProgramObject,
  type ProgramValue,
} from '../../domain/models/effect-program.model';
import { programVariants } from '../../domain/policies/effect-program-schema.policy';
import { initialEffect } from './effect-defaults.form';

export const TimelineKind = {
  Wait: 'waitMs',
  Sequence: 'sequence',
  Parallel: 'parallel',
} as const;

export const TimelineGroups = [TimelineKind.Sequence, TimelineKind.Parallel] as const;
export type TimelinePath = ReadonlyArray<number>;

export function groupTiming(entry: ProgramObject): (typeof TimelineGroups)[number] | undefined {
  return TimelineGroups.find((group) => Array.isArray(entry[group]));
}

export function timelineChildren(node: ProgramObject): ReadonlyArray<ProgramObject> {
  const values = node[TimelineKind.Sequence] ?? node[TimelineKind.Parallel];
  return Array.isArray(values) ? values.filter(isProgramObject) : [];
}

export function delayedStep(
  entry: ProgramObject,
): { delay: number; node: ProgramObject } | undefined {
  if (!Array.isArray(entry[TimelineKind.Sequence])) return;
  const children = timelineChildren(entry);
  if (children.length !== 2) return;
  const [delay, node] = children;
  const ms = delay[TimelineKind.Wait];
  if (
    typeof ms !== 'number' ||
    !Number.isSafeInteger(ms) ||
    ms <= 0 ||
    (!Object.hasOwn(node, 'op') && !Object.hasOwn(node, TimelineKind.Wait))
  )
    return;
  return { delay: ms, node };
}

export function timelineNode(value: ProgramValue | undefined): ProgramObject {
  return isProgramObject(value) ? value : {};
}

export function withOptionalField(
  object: ProgramObject,
  key: string,
  value: ProgramValue | undefined,
): ProgramObject {
  return value === undefined
    ? Object.fromEntries(Object.entries(object).filter(([field]) => field !== key))
    : { ...object, [key]: value };
}

export function editTimeline(
  node: ProgramObject,
  path: TimelinePath,
  edit: (node: ProgramObject) => ProgramObject,
): ProgramObject {
  if (!path.length) return edit(node);
  const [index, ...tail] = path;
  const group = groupTiming(node);
  if (!group || !timelineChildren(node)[index]) return node;
  return {
    ...node,
    [group]: timelineChildren(node).map((child, i) =>
      i === index ? editTimeline(child, tail, edit) : child,
    ),
  };
}

export function timelineEntryAt(
  root: ProgramObject,
  path: TimelinePath,
): ProgramObject | undefined {
  let current: ProgramObject | undefined = root;
  for (const index of path) {
    if (!current || index < 0) return undefined;
    current = timelineChildren(current).at(index);
  }
  return current;
}

export function appendTimelineStep(
  root: ProgramObject,
  step: ProgramObject,
): { readonly timeline: ProgramObject; readonly path: TimelinePath } {
  const prior = Array.isArray(root[TimelineKind.Sequence])
    ? timelineChildren(root)
    : Object.keys(root).length
      ? [root]
      : [];
  return { timeline: { sequence: [...prior, step] }, path: [prior.length] };
}

export function addParallelStep(
  root: ProgramObject,
  anchor: TimelinePath,
  step: ProgramObject,
): ReturnType<typeof appendTimelineStep> | undefined {
  return insertTimelineStep(root, anchor, step, TimelineKind.Parallel);
}

export function insertTimelineStep(
  root: ProgramObject,
  anchor: TimelinePath,
  step: ProgramObject,
  timing: (typeof TimelineGroups)[number],
): ReturnType<typeof appendTimelineStep> | undefined {
  const selected = timelineEntryAt(root, anchor);
  if (
    !selected ||
    (!Object.hasOwn(selected, 'op') &&
      !Object.hasOwn(selected, TimelineKind.Wait) &&
      !(timing === TimelineKind.Sequence && delayedStep(selected)))
  )
    return;
  const parentPath = anchor.slice(0, -1);
  const parent = anchor.length ? timelineEntryAt(root, parentPath) : undefined;
  if (parent && Array.isArray(parent[timing])) {
    const siblings = timelineChildren(parent);
    const index =
      timing === TimelineKind.Parallel ? siblings.length : anchor[anchor.length - 1] + 1;
    return {
      timeline: editTimeline(root, parentPath, () => ({
        [timing]: [...siblings.slice(0, index), step, ...siblings.slice(index)],
      })),
      path: [...parentPath, index],
    };
  }
  return {
    timeline: editTimeline(root, anchor, () => ({ [timing]: [selected, step] })),
    path: [...anchor, 1],
  };
}

export function removeTimelineStep(root: ProgramObject, path: TimelinePath): ProgramObject {
  if (!timelineEntryAt(root, path)) return root;
  if (!path.length) return { sequence: [] };
  const last = path[path.length - 1];
  const parentPath = path.slice(0, -1);
  const container = timelineEntryAt(root, parentPath);
  if (container && timelineChildren(container).length === 1)
    return removeTimelineStep(root, parentPath);
  return editTimeline(root, parentPath, (parent) => {
    const group = groupTiming(parent);
    return group
      ? { ...parent, [group]: timelineChildren(parent).filter((_, index) => index !== last) }
      : parent;
  });
}

export function moveTimelineEntry<T>(
  entries: ReadonlyArray<T>,
  index: number,
  offset: number,
): ReadonlyArray<T> {
  const destination = index + offset;
  if (index < 0 || index >= entries.length || destination < 0 || destination >= entries.length)
    return entries;
  const next = [...entries];
  [next[index], next[destination]] = [next[destination], next[index]];
  return next;
}

export function timelineChoices(
  definition: EffectDefinition,
  trigger: string,
  category: string,
): Array<ProgramOperationVariant> {
  return programVariants(definition, trigger).filter(
    ({ id }) =>
      trigger !== EffectTrigger.Assignment ||
      category === EffectCategory.Defense ||
      !id.startsWith('defense.'),
  );
}

export function newTimelineNode(
  definition: EffectDefinition,
  trigger: string,
  kind: string,
  current?: ProgramObject,
): ProgramObject {
  if (trigger !== EffectTrigger.Assignment) {
    if (kind === TimelineKind.Wait) return { waitMs: 1000 };
    if (TimelineGroups.some((group) => group === kind)) {
      if (TimelineGroups.some((group) => Object.hasOwn(current ?? {}, group)))
        return { [kind]: timelineChildren(current ?? {}) };
      return { [kind]: current ? [current] : [] };
    }
  }
  const schema = programVariants(definition, trigger).find(({ id }) => id === kind)?.schema;
  return schema ? initialEffect(definition.schema, schema, kind) : {};
}

export function requiresTriggerConfirmation(cue: ProgramObject, trigger: string): boolean {
  const prior = cue['trigger'];
  if (prior === trigger) return false;
  const root = timelineNode(cue['timeline']);
  if (prior === EffectTrigger.Assignment || trigger === EffectTrigger.Assignment) {
    return (
      Object.hasOwn(root, 'op') ||
      Object.hasOwn(root, TimelineKind.Wait) ||
      timelineChildren(root).length > 0 ||
      Object.hasOwn(cue, 'atMs') ||
      Object.keys(timelineNode(cue['when'])).length > 0
    );
  }
  return prior === EffectTrigger.Hint && Object.hasOwn(timelineNode(cue['when']), 'hintType');
}

export function parseTimelineNumber(value: string): number | string {
  const decimal = value.trim().replace(',', '.');
  const numeric = Number(decimal);
  return /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(decimal) && Number.isFinite(numeric)
    ? numeric
    : value;
}

export function changeTimelineTrigger(
  definition: EffectDefinition,
  cue: ProgramObject,
  trigger: string,
  category: string,
): ProgramObject {
  if (cue['trigger'] === trigger) return cue;
  if (trigger === EffectTrigger.Assignment) {
    const first = timelineChoices(definition, trigger, category).at(0);
    return { trigger, timeline: first ? newTimelineNode(definition, trigger, first.id) : {} };
  }
  const when = timelineNode(cue['when']);
  const nextWhen =
    trigger === EffectTrigger.Hint ? when : withOptionalField(when, 'hintType', undefined);
  const existing = cue['trigger'] !== EffectTrigger.Assignment;
  return {
    trigger,
    timeline: existing ? timelineNode(cue['timeline']) : { sequence: [] },
    ...(Object.keys(nextWhen).length ? { when: nextWhen } : {}),
    ...(existing && Object.hasOwn(cue, 'atMs') ? { atMs: cue['atMs'] } : {}),
  };
}

export function timelineLength(node: ProgramObject): number {
  const children = timelineChildren(node);
  if (Array.isArray(node[TimelineKind.Sequence]))
    return children.reduce((total, child) => total + timelineLength(child), 0);
  if (Array.isArray(node[TimelineKind.Parallel]))
    return children.reduce((duration, child) => Math.max(duration, timelineLength(child)), 0);
  return numberOrZero(node['durationMs'] ?? node['waitMs']);
}

export function numberOrZero(value: ProgramValue | undefined): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}
