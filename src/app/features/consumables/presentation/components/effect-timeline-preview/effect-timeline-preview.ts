import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideZoomIn,
  lucideZoomOut,
  lucideScan,
  lucideClock,
  lucideArrowLeft,
  lucideArrowRight,
  lucideArrowUp,
  lucideArrowDown,
  lucideCopy,
  lucideCopyPlus,
  lucideClipboardPaste,
  lucidePencil,
} from '@ng-icons/lucide';
import { LocaleFormatService } from '@app/core/i18n/language/locale-format.service';
import { HlmContextMenuTrigger } from '@spartan-ng/helm/context-menu';
import { ActionMenu } from '@shared/ui/action-menu/action-menu';
import type { ActionMenuItem } from '@shared/ui/action-menu/action-menu-item';
import { IconButton } from '@shared/ui/icon-button/icon-button';
import { TranslocoDirective } from '@jsverse/transloco';
import { translatedOperation } from '../../view-models/effect-feedback.view-model';
import type { EffectParameter } from '../../view-models/effect-parameters.view-model';
import type { TimelinePath } from '../../forms/effect-timeline.form';
import type { ClipPosition } from '../../forms/timeline-tracks.form';
import type {
  EffectTimelineViewModel,
  TimelineClip,
} from '../../view-models/effect-timeline.view-model';
import {
  fitTimelineDuration,
  type TimelineDurationBounds,
} from '../../view-models/timeline-duration.view-model';
import {
  END_SPACE_PX,
  MAX_CANVAS_PX,
  type TimelineScale,
} from '../../view-models/timeline-scale.view-model';
import { TimelineGesture, type ClipDrag, type ClipDurationChange } from './timeline-gesture';
import { TimelineViewport } from './timeline-viewport';
import { TimelineSummary } from './timeline-summary';
import { clipTones, family } from './timeline-colors';
import { ClipAction, type ClipCommand, clipTools } from './clip-action';

@Component({
  selector: 'app-effect-timeline-preview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    TranslocoDirective,
    HlmContextMenuTrigger,
    ActionMenu,
    IconButton,
    NgIcon,
    TimelineViewport,
    TimelineSummary,
  ],
  providers: [
    TimelineGesture,
    provideIcons({
      lucideZoomIn,
      lucideZoomOut,
      lucideScan,
      lucideClock,
      lucideArrowLeft,
      lucideArrowRight,
      lucideArrowUp,
      lucideArrowDown,
      lucideCopy,
      lucideCopyPlus,
      lucideClipboardPaste,
      lucidePencil,
    }),
  ],
  host: { class: 'block min-w-0', '(keydown.escape)': 'cancelDrag($event)' },
  templateUrl: './effect-timeline-preview.html',
})
export class EffectTimelinePreview {
  readonly view = input.required<EffectTimelineViewModel>();
  readonly parameters = input.required<ReadonlyMap<string, ReadonlyArray<EffectParameter>>>();
  readonly selectedKey = input<string | null>(null);
  readonly canPaste = input(false);
  readonly disabled = input(false);
  readonly durationLimits = input<ReadonlyMap<string, TimelineDurationBounds>>(new Map());
  readonly clipSelected = output<TimelinePath>();
  readonly clipTargeted = output<TimelinePath>();
  readonly clipCommand = output<ClipCommand>();
  readonly moved = output<ClipPosition>();
  readonly durationChanged = output<ClipDurationChange>();
  protected readonly selected = computed(() =>
    this.view().clips.find((clip) => clip.key === this.selectedKey()),
  );
  protected readonly gesture = inject(TimelineGesture);
  protected readonly format = inject(LocaleFormatService);
  protected readonly actions = ClipAction;
  protected readonly tools = clipTools;
  protected readonly label = translatedOperation;
  protected readonly family = family;
  protected readonly tones = clipTones;
  protected readonly families = computed(() => [
    ...new Set(this.view().clips.map((clip) => family(clip.label))),
  ]);
  protected readonly seconds = (ms: number): string => this.format.decimal(ms / 1000);
  protected readonly dragging = computed(() => {
    const draft = this.gesture.preview();
    return draft && this.view().clips.some((clip) => clip.key === draft.key) ? draft : null;
  });

  protected draftWidth(scale: TimelineScale, drag: ClipDrag): number {
    return Math.min(
      MAX_CANVAS_PX,
      Math.max(
        scale.width,
        Math.ceil((drag.start + drag.durationMs) * scale.pixelsPerMs) + END_SPACE_PX,
      ),
    );
  }

  protected unavailable(action: ClipAction, clip: TimelineClip): boolean {
    if (this.disabled() || this.dragging()) return true;
    const track = this.view().rails[clip.rail];
    switch (action) {
      case ClipAction.Paste:
        return !this.canPaste();
      case ClipAction.Earlier:
        return track.at(0) === clip;
      case ClipAction.Later:
        return track.at(-1) === clip;
      case ClipAction.Up:
        return track.length === 1 && clip.rail === 0;
      case ClipAction.Down:
        return track.length === 1 && clip.rail === this.view().rails.length - 1;
      case ClipAction.Edit:
      case ClipAction.Copy:
      case ClipAction.Duplicate:
      case ClipAction.Remove:
        return false;
    }
  }

  protected clipActions(
    t: (key: string) => string,
    clip: TimelineClip,
  ): ReadonlyArray<ActionMenuItem<ClipAction>> {
    return [
      ...clipTools.map(({ action, icon }) => ({
        value: action,
        icon,
        label: t('tools.' + action),
        disabled: this.unavailable(action, clip),
      })),
      { value: ClipAction.Remove, label: t('workspace.removeClip'), destructive: true },
    ];
  }

  protected start(
    event: PointerEvent,
    clip: TimelineClip,
    viewport: TimelineViewport,
    track: HTMLElement,
    limits?: TimelineDurationBounds,
  ): void {
    this.gesture.resetClick();
    if (
      this.disabled() ||
      (!limits && event.pointerType === 'touch' && clip.key !== this.selectedKey())
    )
      return;
    const view = this.view();
    this.gesture.begin(event, {
      clip,
      viewport: viewport.element,
      scale: viewport.scale(),
      height: track.offsetHeight,
      rails: view.rails.length,
      edges: [
        view.offset,
        ...view.clips
          .filter((item) => item.key !== clip.key)
          .flatMap((item) => [item.start, item.end]),
      ],
      offset: view.offset,
      limits,
    });
  }

  protected finish(event: PointerEvent, clip: TimelineClip): void {
    const drag = this.gesture.finish(event);
    if (!drag || this.disabled() || drag.key !== clip.key) return;
    if (drag.resizing) {
      if (drag.durationMs !== clip.end - clip.start)
        this.durationChanged.emit({ path: clip.path, durationMs: drag.durationMs });
    } else this.moved.emit(drag);
  }

  protected cancelDrag(event: Event): void {
    if (!this.gesture.preview()) return;
    event.stopPropagation();
    event.preventDefault();
    this.gesture.cancel();
  }

  protected nudge(event: KeyboardEvent, clip: TimelineClip, viewport: TimelineViewport): void {
    if (
      this.disabled() ||
      event.ctrlKey ||
      event.metaKey ||
      !['ArrowRight', 'ArrowLeft'].includes(event.key)
    )
      return;
    event.preventDefault();
    const step = event.altKey ? 1 : event.shiftKey ? 1000 : viewport.scale().gridMs;
    this.moved.emit({
      key: clip.key,
      rail: clip.rail,
      start: clip.start + (event.key === 'ArrowRight' ? step : -step),
    });
  }

  protected select(event: MouseEvent, clip: TimelineClip): void {
    if (this.disabled() || this.gesture.suppressClick(event)) return;
    if (
      event instanceof PointerEvent &&
      event.pointerType === 'touch' &&
      clip.key !== this.selectedKey()
    ) {
      this.clipTargeted.emit(clip.path);
    } else this.clipSelected.emit(clip.path);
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
}
