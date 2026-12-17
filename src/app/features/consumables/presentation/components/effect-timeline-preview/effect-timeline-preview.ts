import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { LocaleFormatService } from '@app/core/i18n/language/locale-format.service';
import { HlmContextMenuTrigger } from '@spartan-ng/helm/context-menu';
import { ActionMenu } from '@shared/ui/action-menu/action-menu';
import type { ActionMenuItem } from '@shared/ui/action-menu/action-menu-item';
import { TranslocoDirective } from '@jsverse/transloco';
import {
  parameterSummary,
  type EffectParameter,
} from '../../view-models/effect-parameters.view-model';
import { effectWarning, translatedOperation } from '../../view-models/effect-feedback.view-model';
import type { TimelinePath } from '../../forms/effect-timeline.form';
import {
  type EffectTimelineViewModel,
  TimelineClipKind,
} from '../../view-models/effect-timeline.view-model';
import {
  fitTimelineDuration,
  type TimelineDurationBounds,
} from '../../view-models/timeline-duration.view-model';
import { TimelineDurationGesture, type ClipDurationChange } from './timeline-duration-gesture';

import { RULER_SNAP_DIVISIONS, snapTimelinePosition } from './timeline-snap';

const ClipAction = { Edit: 'edit', Remove: 'remove' } as const;
type ClipAction = (typeof ClipAction)[keyof typeof ClipAction];

const EffectFamily = {
  Audio: 'audio',
  Poster: 'poster',
  Hints: 'hints',
  Rules: 'rules',
  Defense: 'defense',
  Wait: 'wait',
  Other: 'other',
} as const;
type EffectFamily = (typeof EffectFamily)[keyof typeof EffectFamily];

const clipTones: Readonly<Record<EffectFamily, string>> = {
  audio:
    'bg-[color-mix(in_oklab,var(--chart-2)_22%,var(--background))] dark:bg-[color-mix(in_oklab,var(--chart-2)_38%,var(--background))]',
  poster:
    'bg-[color-mix(in_oklab,var(--chart-1)_22%,var(--background))] dark:bg-[color-mix(in_oklab,var(--chart-1)_38%,var(--background))]',
  hints:
    'bg-[color-mix(in_oklab,var(--chart-3)_22%,var(--background))] dark:bg-[color-mix(in_oklab,var(--chart-3)_38%,var(--background))]',
  rules:
    'bg-[color-mix(in_oklab,var(--chart-4)_22%,var(--background))] dark:bg-[color-mix(in_oklab,var(--chart-4)_38%,var(--background))]',
  defense:
    'bg-[color-mix(in_oklab,var(--chart-5)_22%,var(--background))] dark:bg-[color-mix(in_oklab,var(--chart-5)_38%,var(--background))]',
  wait: 'bg-accent',
  other: 'bg-muted',
};

@Component({
  selector: 'app-effect-timeline-preview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoDirective, HlmContextMenuTrigger, ActionMenu],
  providers: [TimelineDurationGesture],
  templateUrl: './effect-timeline-preview.html',
})
export class EffectTimelinePreview {
  readonly view = input.required<EffectTimelineViewModel>();
  readonly parameters = input.required<ReadonlyMap<string, ReadonlyArray<EffectParameter>>>();
  readonly playbackMs = input<number | null>(null);
  readonly selectedKey = input<string | null>(null);
  readonly disabled = input(false);
  readonly clipSelected = output<TimelinePath>();
  readonly clipEditRequested = output<TimelinePath>();
  readonly clipRemoved = output<TimelinePath>();
  readonly durationChanged = output<ClipDurationChange>();
  readonly durationLimits = input<ReadonlyMap<string, TimelineDurationBounds>>(new Map());
  protected readonly gesture = inject(TimelineDurationGesture);
  protected readonly clipKinds = TimelineClipKind;
  protected readonly summary = parameterSummary;
  protected readonly decimal = (value: number): string => this.format.decimal(value);
  protected readonly feedback = effectWarning;
  protected readonly clipLabel = translatedOperation;
  protected readonly activeEffects = computed(() =>
    this.view().clips.filter(
      (clip) =>
        clip.kind !== TimelineClipKind.Wait &&
        this.cursorMs() >= clip.start &&
        (this.cursorMs() < clip.end ||
          (clip.kind === TimelineClipKind.Instant && this.cursorMs() === clip.start)),
    ),
  );
  protected readonly format = inject(LocaleFormatService);
  private readonly playheadMs = signal(0);
  protected readonly cursorMs = computed(() =>
    Math.min(this.playbackMs() ?? this.playheadMs(), this.view().duration),
  );
  protected readonly cursorPercent = computed(() => (this.cursorMs() / this.view().duration) * 100);
  protected readonly snapDivisions = RULER_SNAP_DIVISIONS;
  protected readonly minorTicks = Array.from({ length: RULER_SNAP_DIVISIONS }, (_, index) => index);
  private readonly snapGrid = computed(() => this.view().duration / RULER_SNAP_DIVISIONS);
  protected readonly cursor = computed(() => Math.round(this.cursorMs() / this.snapGrid()));

  protected moveCursor(event: Event): void {
    if (event.target instanceof HTMLInputElement && !this.disabled())
      this.playheadMs.set(
        snapTimelinePosition(event.target.valueAsNumber * this.snapGrid(), this.snapGrid()),
      );
  }

  protected selectClip(path: TimelinePath, start: number): void {
    if (this.disabled()) return;
    this.playheadMs.set(start);
    this.clipSelected.emit(path);
  }

  protected clipActions(t: (key: string) => string): ReadonlyArray<ActionMenuItem<ClipAction>> {
    return [
      { value: ClipAction.Edit, label: t('workspace.editParameters') },
      { value: ClipAction.Remove, label: t('workspace.removeClip'), destructive: true },
    ];
  }

  protected chooseClipAction(action: ClipAction, path: TimelinePath, start: number): void {
    if (this.disabled()) return;
    if (action === ClipAction.Edit) {
      this.selectClip(path, start);
      this.clipEditRequested.emit(path);
    } else this.clipRemoved.emit(path);
  }

  protected durationAt(key: string, durationMs: number): number {
    const preview = this.gesture.preview();
    return preview?.key === key ? preview.durationMs : durationMs;
  }

  protected previewWidth(key: string, durationMs: number, left: number, width: number): number {
    if (this.gesture.preview()?.key !== key) return width;
    return Math.min(100 - left, Math.max(4, (durationMs / this.view().duration) * 100));
  }

  protected startResize(
    event: PointerEvent,
    key: string,
    durationMs: number,
    startMs: number,
    track: HTMLElement,
    bounds: TimelineDurationBounds,
  ): void {
    if (!this.disabled()) {
      this.gesture.begin(
        event,
        key,
        durationMs,
        this.view().duration / track.getBoundingClientRect().width,
        bounds,
        startMs,
        this.snapGrid(),
      );
    }
  }

  protected finishResize(event: PointerEvent, path: TimelinePath): void {
    const durationMs = this.gesture.finish(event);
    if (!this.disabled() && durationMs !== undefined)
      this.durationChanged.emit({ path, durationMs });
  }

  protected resizeFromKeyboard(
    event: KeyboardEvent,
    path: TimelinePath,
    durationMs: number,
    bounds: TimelineDurationBounds,
  ): void {
    if (this.disabled()) return;
    const step = event.shiftKey ? 1000 : 100;
    let value: number;
    switch (event.key) {
      case 'ArrowLeft':
      case 'ArrowDown':
        value = durationMs - step;
        break;
      case 'ArrowRight':
      case 'ArrowUp':
        value = durationMs + step;
        break;
      case 'Home':
        value = bounds.minimum;
        break;
      case 'End':
        value = bounds.maximum;
        break;
      default:
        return;
    }
    event.preventDefault();
    const next = fitTimelineDuration(value, bounds);
    if (next !== durationMs) this.durationChanged.emit({ path, durationMs: next });
  }

  protected readonly families = computed(() => [
    ...new Set(
      this.view()
        .rails.flat()
        .map((clip) => this.family(clip.label)),
    ),
  ]);
  protected readonly tones = clipTones;

  protected family(operation: string): EffectFamily {
    switch (operation.split('.')[0]) {
      case 'audio':
        return EffectFamily.Audio;
      case 'poster':
        return EffectFamily.Poster;
      case 'hints':
        return EffectFamily.Hints;
      case 'timer':
      case 'choices':
        return EffectFamily.Rules;
      case 'defense':
        return EffectFamily.Defense;
      case '':
        return EffectFamily.Wait;
      default:
        return EffectFamily.Other;
    }
  }
}
