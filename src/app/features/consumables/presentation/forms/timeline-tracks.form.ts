import type { ProgramObject } from '../../domain/models/effect-program.model';
import type {
  EffectTimelineViewModel,
  TimelineClip,
} from '../view-models/effect-timeline.view-model';
import type { TimelinePath } from './effect-timeline.form';

export interface ClipPosition {
  readonly key: string;
  readonly start: number;
  readonly rail: number;
}

export interface TimelineEdit {
  readonly timeline: ProgramObject;
  readonly path: TimelinePath;
}

function intersects(first: TimelineClip, second: TimelineClip): boolean {
  return first.start === second.start || (first.start < second.end && second.start < first.end);
}

export function targetRail(
  view: EffectTimelineViewModel,
  clip: TimelineClip,
  position: ClipPosition,
): number {
  const rail = Math.min(view.rails.length, Math.max(-1, position.rail));
  const candidate = { ...clip, start: position.start, end: position.start + clip.end - clip.start };
  const collision = view.rails[rail]?.some(
    (other) => other.key !== clip.key && intersects(candidate, other),
  );
  if (!collision) return rail;
  return rail + (rail < clip.rail ? -0.5 : 0.5);
}

export function moveTimelineClip(
  view: EffectTimelineViewModel,
  position: ClipPosition,
): TimelineEdit | undefined {
  const clip = view.clips.find((entry) => entry.key === position.key);
  if (!clip || !Number.isSafeInteger(position.start) || !Number.isInteger(position.rail)) return;
  const start = Math.max(view.offset, position.start);
  if (clip.start === start && position.rail === clip.rail) return;
  const rail = targetRail(view, clip, { ...position, start });
  const moved = { ...clip, start, end: start + clip.end - clip.start };
  const tracks = view.rails.map((row) => row.filter((entry) => entry.key !== clip.key));
  if (rail < 0 || !Number.isInteger(rail) || rail >= tracks.length) {
    tracks.splice(Math.max(0, Math.ceil(rail)), 0, [moved]);
  } else {
    tracks[rail].push(moved);
    tracks[rail].sort((a, b) => a.start - b.start);
  }
  const occupied = tracks.filter((row) => row.length);
  if (
    start === clip.start &&
    occupied.findIndex((row) => row.includes(moved)) === clip.rail &&
    occupied.length === view.rails.length
  )
    return;
  return encodeTracks(occupied, view.offset, moved);
}

export function reorderTrackClip(
  view: EffectTimelineViewModel,
  clip: TimelineClip,
  direction: -1 | 1,
): TimelineEdit | undefined {
  const track = view.rails.at(clip.rail);
  if (!track) return;
  const index = track.indexOf(clip);
  const next = index + direction;
  if (index < 0 || next < 0 || next >= track.length) return;
  const neighbor = track[next];
  const [first, second] = direction === 1 ? [clip, neighbor] : [neighbor, clip];
  const earlier = { ...second, start: first.start, end: first.start + (second.end - second.start) };
  const later = { ...first, start: second.end - (first.end - first.start), end: second.end };
  const reordered = [...track];
  reordered.splice(Math.min(index, index + direction), 2, earlier, later);
  const tracks = view.rails.map((row) => (row === track ? reordered : row));
  return encodeTracks(tracks, view.offset, direction === 1 ? later : earlier);
}

function encodeTracks(
  tracks: ReadonlyArray<ReadonlyArray<TimelineClip>>,
  offset: number,
  selected: TimelineClip,
): TimelineEdit {
  let path: TimelinePath = [];
  const rows = tracks.map((track, rail) => {
    let end = offset;
    const sequence = track.map((clip, index) => {
      const delay = clip.start - end;
      end = clip.end;
      if (clip === selected) {
        path = [...(tracks.length > 1 ? [rail] : []), index, ...(delay > 0 ? [1] : [])];
      }
      return delay > 0 ? { sequence: [{ waitMs: delay }, clip.node] } : clip.node;
    });
    return { sequence };
  });
  return { timeline: rows.length === 1 ? rows[0] : { parallel: rows }, path };
}
