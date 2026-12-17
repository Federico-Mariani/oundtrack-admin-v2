import type { ProgramObject } from '../../domain/models/effect-program.model';
import { numberOrZero, timelineChildren, type TimelinePath } from '../forms/effect-timeline.form';

import { protectedGroup } from '../forms/timeline-defense.form';

export const TimelineClipKind = {
  Effect: 'effect',
  Wait: 'wait',
  Instant: 'instant',
} as const;
export type TimelineClipKind = (typeof TimelineClipKind)[keyof typeof TimelineClipKind];

export interface TimelineClip {
  readonly number: number;
  readonly node: ProgramObject;
  readonly path: TimelinePath;
  readonly key: string;
  readonly label: string;
  readonly group?: string;
  readonly start: number;
  readonly end: number;
  readonly kind: TimelineClipKind;
}

interface TimelineRailClip extends TimelineClip {
  readonly left: number;
  readonly width: number;
}

export interface EffectTimelineViewModel {
  readonly clips: ReadonlyArray<TimelineClip>;
  readonly concurrent: number;
  readonly duration: number;
  readonly end: number;
  readonly ticks: ReadonlyArray<number>;
  readonly rails: ReadonlyArray<ReadonlyArray<TimelineRailClip>>;
}

export function timelinePathKey(path: TimelinePath): string {
  return path.length ? path.join('.') : 'root';
}

export function effectTimelineView(node: ProgramObject, offset: number): EffectTimelineViewModel {
  const clips: Array<TimelineClip> = [];
  // Drafts can temporarily exceed the save limit. Keep preview work bounded anyway.
  let visits = 0;
  function walk(entry: ProgramObject, start: number, path: TimelinePath): number {
    if (++visits > 508 || path.length > 31) return start;
    const children = timelineChildren(entry);
    if (Array.isArray(entry['sequence'])) {
      return children.reduce(
        (cursor, child, index) => walk(child, cursor, [...path, index]),
        start,
      );
    }
    if (Array.isArray(entry['parallel'])) {
      return children.reduce(
        (end, child, index) => Math.max(end, walk(child, start, [...path, index])),
        start,
      );
    }
    const label = entry['op'];
    const wait = Object.hasOwn(entry, 'waitMs');
    if (!wait && typeof label !== 'string') return start;
    const duration = Math.max(0, numberOrZero(wait ? entry['waitMs'] : entry['durationMs']));
    const end = start + duration;
    const group = protectedGroup(entry);
    clips.push({
      number: clips.length + 1,
      node: entry,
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
    });
    return end;
  }

  const extent = walk(node, Math.max(0, numberOrZero(offset)), []);
  // Reserve enough room for the hit area of an instant event without moving it earlier.
  const minimumClipWidth = 4;
  const targetStep = Math.max(250, extent / (4 * (1 - minimumClipWidth / 100)));
  const magnitude = 10 ** Math.floor(Math.log10(targetStep));
  const step =
    ([1, 1.25, 1.5, 2, 2.5, 5, 10].find((factor) => factor * magnitude >= targetStep) ?? 10) *
    magnitude;
  const duration = step * 4;
  const rails: Array<Array<TimelineRailClip>> = [];
  const occupiedUntil: Array<number> = [];
  const sorted = clips.sort((a, b) => a.start - b.start);
  for (const clip of sorted) {
    // Reserve room around instant events and very short clips so they remain selectable.
    const left = (clip.start / duration) * 100;
    const width = Math.max(minimumClipWidth, ((clip.end - clip.start) / duration) * 100);
    const freeRail = occupiedUntil.findIndex((end) => end <= left);
    const rail = freeRail < 0 ? rails.length : freeRail;
    const rendered = { ...clip, left, width: Math.min(width, 100 - left) };
    (rails[rail] ??= []).push(rendered);
    occupiedUntil[rail] = left + rendered.width;
  }
  return {
    clips: sorted,
    concurrent: peakEffects(sorted),
    duration,
    end: extent,
    ticks: [0, step, step * 2, step * 3, duration],
    rails,
  };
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
