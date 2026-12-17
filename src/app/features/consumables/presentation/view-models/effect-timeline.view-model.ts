import type { ProgramObject } from '../../domain/models/effect-program.model';
import {
  numberOrZero,
  timelineChildren,
  type TimelinePath,
  TimelineKind,
  delayedStep,
} from '../forms/effect-timeline.form';

import { protectedGroup } from '../forms/timeline-defense.form';

export const TimelineClipKind = {
  Effect: 'effect',
  Wait: 'wait',
  Instant: 'instant',
} as const;
export type TimelineClipKind = (typeof TimelineClipKind)[keyof typeof TimelineClipKind];

export interface TimelineClip {
  readonly number: number;
  readonly rail: number;
  readonly slot: TimelinePath;
  readonly node: ProgramObject;
  readonly path: TimelinePath;
  readonly key: string;
  readonly label: string;
  readonly group?: string;
  readonly start: number;
  readonly end: number;
  readonly kind: TimelineClipKind;
}

export interface EffectTimelineViewModel {
  readonly clips: ReadonlyArray<TimelineClip>;
  readonly concurrent: number;
  readonly offset: number;
  readonly end: number;
  readonly rails: ReadonlyArray<ReadonlyArray<TimelineClip>>;
}

export function timelinePathKey(path: TimelinePath): string {
  return path.length ? path.join('.') : 'root';
}

export function effectTimelineView(node: ProgramObject, offset: number): EffectTimelineViewModel {
  const clips: Array<TimelineClip> = [];
  const rails: Array<Array<TimelineClip>> = [];
  let visits = 0;
  function walk(
    entry: ProgramObject,
    start: number,
    path: TimelinePath,
    rail: number,
    slot = path,
  ): number {
    if (++visits > 508 || path.length > 31) return start;
    const children = timelineChildren(entry);
    if (Array.isArray(entry[TimelineKind.Sequence])) {
      return children.reduce((cursor, child, index) => {
        const childPath = [...path, index];
        const delayed = delayedStep(child);
        return delayed
          ? walk(delayed.node, cursor + delayed.delay, [...childPath, 1], rail, childPath)
          : walk(child, cursor, childPath, rail);
      }, start);
    }
    if (Array.isArray(entry[TimelineKind.Parallel])) {
      let end = start;
      let nextRail = rail;
      for (const [index, child] of children.entries()) {
        const first = clips.length;
        end = Math.max(end, walk(child, start, [...path, index], nextRail));
        for (const clip of clips.slice(first)) nextRail = Math.max(nextRail, clip.rail + 1);
      }
      return end;
    }
    const label = entry['op'];
    const wait = Object.hasOwn(entry, TimelineKind.Wait);
    if (!wait && typeof label !== 'string') return start;
    const duration = Math.max(
      0,
      numberOrZero(wait ? entry[TimelineKind.Wait] : entry['durationMs']),
    );
    const end = start + duration;
    const group = protectedGroup(entry);
    const clip = {
      number: clips.length + 1,
      node: entry,
      slot,
      rail,
      path,
      key: timelinePathKey(path),
      label: typeof label === 'string' ? label : '',
      ...(group && { group }),
      start,
      end,
      kind: wait
        ? TimelineClipKind.Wait
        : duration
          ? TimelineClipKind.Effect
          : TimelineClipKind.Instant,
    };
    (rails[rail] ??= []).push(clip);
    clips.push(clip);
    return end;
  }

  const delay = Math.max(0, numberOrZero(offset));
  const end = walk(node, delay, [], 0);
  clips.sort((a, b) => a.start - b.start);
  return { clips, concurrent: peakEffects(clips), end, offset: delay, rails };
}

function peakEffects(clips: ReadonlyArray<TimelineClip>): number {
  const effects = clips.filter((clip) => clip.kind === TimelineClipKind.Effect);
  const ends = effects.map((clip) => clip.end).sort((a, b) => a - b);
  let ended = 0;
  let peak = 0;
  for (const [index, clip] of effects.entries()) {
    while (ends[ended] <= clip.start) ended++;
    peak = Math.max(peak, index + 1 - ended);
  }
  return peak;
}
