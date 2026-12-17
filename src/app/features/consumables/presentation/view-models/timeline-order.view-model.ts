import type { ProgramObject } from '../../domain/models/effect-program.model';
import {
  timelineChildren,
  timelineEntryAt,
  timelineLength,
  TimelineGroups,
  TimelineKind,
  type TimelinePath,
} from '../forms/effect-timeline.form';
import { timelinePathKey, type TimelineClip } from './effect-timeline.view-model';

export function groupTiming(entry: ProgramObject): (typeof TimelineGroups)[number] | undefined {
  return TimelineGroups.find((group) => Array.isArray(entry[group]));
}

interface OrderRow {
  readonly key: string;
  readonly path: TimelinePath;
  readonly clip?: TimelineClip;
  readonly group?: (typeof TimelineGroups)[number];
  readonly start: number;
  readonly duration: number;
  readonly labels: ReadonlyArray<TimelineClip>;
  readonly count: number;
}

interface TimelineOrder {
  readonly parent: ProgramObject;
  readonly timing?: (typeof TimelineGroups)[number];
  readonly rows: ReadonlyArray<OrderRow>;
  readonly sequence: number;
  readonly parallel: number;
  readonly simultaneous: boolean;
}

export function firstOrderPath(root: ProgramObject): TimelinePath {
  const path: Array<number> = [];
  let children = timelineChildren(root);
  while (children.length === 1 && groupTiming(children[0]) && path.length < 31) {
    path.push(0);
    children = timelineChildren(children[0]);
  }
  return path;
}

export function timelineOrder(
  root: ProgramObject,
  path: TimelinePath,
  clips: ReadonlyMap<string, TimelineClip>,
): TimelineOrder {
  const parent = timelineEntryAt(root, path) ?? root;
  const timing = groupTiming(parent);
  const children = timing ? timelineChildren(parent) : [parent];
  const rows = children.map((child, index) => {
    const childPath = timing ? [...path, index] : path;
    const key = timelinePathKey(childPath);
    const group = groupTiming(child);
    const clip = clips.get(key);
    const descendants = group
      ? Array.from(clips.values()).filter((item) => item.key.startsWith(key + '.'))
      : [];
    const start = (clip ?? descendants.at(0))?.start ?? 0;
    const duration = Math.max(0, timelineLength(child));
    return {
      key,
      path: childPath,
      clip,
      group,
      start,
      duration,
      labels: descendants.slice(0, 2),
      count: descendants.length,
    };
  });
  const sequence = rows.reduce((total, row) => total + row.duration, 0);
  const parallel = rows.reduce((longest, row) => Math.max(longest, row.duration), 0);
  return {
    parent,
    timing,
    rows,
    sequence,
    parallel,
    simultaneous: timing === TimelineKind.Parallel,
  };
}
