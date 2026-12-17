import type { ProgramObject, ProgramValue } from '../../domain/models/effect-program.model';
import { EffectOperation } from '../forms/effect-defaults.form';
import { numberOrZero, timelineNode } from '../forms/effect-timeline.form';
import { DefenseOperation } from '../forms/timeline-defense.form';
import {
  effectTimelineView,
  type EffectTimelineViewModel,
  type TimelineClip,
  TimelineClipKind,
} from './effect-timeline.view-model';

export const SampleFamily = {
  Audio: 'audio',
  Poster: 'poster',
  Hints: 'hints',
  Timer: 'timer',
  Choices: 'choices',
  Defense: 'defense',
} as const;

export interface RehearsalFrame {
  readonly active: ReadonlyArray<TimelineClip>;
  readonly effects: ReadonlyMap<string, TimelineClip>;
  readonly elapsed: number;
  readonly cut: number;
}

export function soloTimeline(entry: ProgramObject): EffectTimelineViewModel {
  if (!Object.hasOwn(entry, 'op') || Object.hasOwn(entry, 'durationMs'))
    return effectTimelineView(entry, 0);
  const unlock = numberOrZero(entry['unlockAfterMs']);
  const interval = numberOrZero(entry['revealEveryMs']);
  const durationMs = Math.max(6000, unlock + 3 * interval + 1000);
  return effectTimelineView({ ...entry, params: entry, durationMs }, 0);
}

export function sampleParameters(clip?: TimelineClip): ProgramObject {
  return timelineNode(clip?.node['params']);
}

export function sampleNumber(
  value: ProgramValue | undefined,
  min: number,
  max: number,
  fallback = min,
): number {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.min(max, Math.max(min, value))
    : fallback;
}

export function sampleFamily(clip: TimelineClip): string {
  return clip.label.split('.')[0];
}

export function rehearsalFrame(
  clips: ReadonlyArray<TimelineClip>,
  elapsed: number,
): RehearsalFrame {
  const active = clips.filter(
    (clip) =>
      clip.start <= elapsed &&
      (elapsed < clip.end || (clip.kind === TimelineClipKind.Instant && clip.start === elapsed)),
  );
  const shields = new Set(active.map((clip) => clip.group).filter(Boolean));
  const protectedHints = new Set(
    active
      .filter((clip) => clip.label === DefenseOperation.ProtectHint)
      .map((clip) => sampleParameters(clip)['hintType']),
  );
  const effects = new Map<string, TimelineClip>();
  for (const clip of active) {
    const { label } = clip;
    if (shields.has(sampleFamily(clip)) && label !== EffectOperation.Shorten) continue;
    if (
      (label === EffectOperation.ActorCrop && protectedHints.has('actor')) ||
      (label === EffectOperation.FrameTiles && protectedHints.has('frame')) ||
      (label === EffectOperation.MaskWords &&
        protectedHints.has(sampleParameters(clip)['hintType']))
    )
      continue;
    if ((effects.get(label)?.number ?? 0) < clip.number) effects.set(label, clip);
  }
  const cut = clips.reduce(
    (total, clip) =>
      clip.label === EffectOperation.Shorten && clip.start <= elapsed
        ? total + numberOrZero(sampleParameters(clip)['byMs'])
        : total,
    0,
  );
  return { active, effects, elapsed, cut };
}

export function revealedSteps(
  clip: TimelineClip | undefined,
  elapsed: number,
  steps: number,
): number {
  if (!clip || clip.end <= clip.start) return steps;
  return Math.min(
    steps,
    1 + Math.floor((Math.max(0, elapsed - clip.start) * steps) / (clip.end - clip.start)),
  );
}

export function unlockedAnswers(clip: TimelineClip | undefined, elapsed: number): number {
  if (!clip) return 4;
  const params = sampleParameters(clip);
  const sinceUnlock = elapsed - clip.start - numberOrZero(params['unlockAfterMs']);
  const interval = numberOrZero(params['revealEveryMs']);
  if (sinceUnlock < 0) return 0;
  return interval > 0 ? Math.min(4, 1 + Math.floor(sinceUnlock / interval)) : 4;
}
export function maskedExample(text: string, clip: TimelineClip | undefined): string {
  const indexes = sampleParameters(clip)['wordIndexes'];
  if (!Array.isArray(indexes)) return text;
  const hidden = new Set(indexes);
  let index = 0;
  return text.replace(/[\p{L}\p{N}\p{M}]+(?:['’][\p{L}\p{N}\p{M}]+)*/gu, (word) =>
    hidden.has(index++) ? '•••' : word,
  );
}
