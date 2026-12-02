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
import { TranslocoDirective } from '@jsverse/transloco';
import type { ProgramObject } from '../../../domain/models/effect-program.model';
import type { TimelinePath } from '../../forms/effect-timeline.form';
import { effectTimelineView } from '../../view-models/effect-timeline.view-model';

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
    'border-[color:var(--chart-2)] bg-[color-mix(in_oklab,var(--chart-2)_22%,var(--background))] dark:bg-[color-mix(in_oklab,var(--chart-2)_38%,var(--background))]',
  poster:
    'border-[color:var(--chart-1)] bg-[color-mix(in_oklab,var(--chart-1)_22%,var(--background))] dark:bg-[color-mix(in_oklab,var(--chart-1)_38%,var(--background))]',
  hints:
    'border-[color:var(--chart-3)] bg-[color-mix(in_oklab,var(--chart-3)_22%,var(--background))] dark:bg-[color-mix(in_oklab,var(--chart-3)_38%,var(--background))]',
  rules:
    'border-[color:var(--chart-4)] bg-[color-mix(in_oklab,var(--chart-4)_22%,var(--background))] dark:bg-[color-mix(in_oklab,var(--chart-4)_38%,var(--background))]',
  defense:
    'border-[color:var(--chart-5)] bg-[color-mix(in_oklab,var(--chart-5)_22%,var(--background))] dark:bg-[color-mix(in_oklab,var(--chart-5)_38%,var(--background))]',
  wait: 'border-dashed border-muted-foreground/60 bg-muted',
  other: 'border-border bg-muted',
};

@Component({
  selector: 'app-effect-timeline-preview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoDirective],
  templateUrl: './effect-timeline-preview.html',
})
export class EffectTimelinePreview {
  readonly timeline = input.required<ProgramObject>();
  readonly offset = input(0);
  readonly selectedKey = input<string | null>(null);
  readonly disabled = input(false);
  readonly clipSelected = output<TimelinePath>();
  protected readonly view = computed(() => effectTimelineView(this.timeline(), this.offset()));
  protected readonly format = inject(LocaleFormatService);
  private readonly playheadMs = signal(0);
  protected readonly cursorMs = computed(() => Math.min(this.playheadMs(), this.view().duration));
  protected readonly cursorPercent = computed(() => (this.cursorMs() / this.view().duration) * 100);
  protected readonly cursor = computed(() => Math.round(this.cursorPercent() * 10));

  protected moveCursor(event: Event): void {
    if (event.target instanceof HTMLInputElement)
      this.playheadMs.set((event.target.valueAsNumber / 1000) * this.view().duration);
  }

  protected selectClip(path: TimelinePath, start: number): void {
    this.playheadMs.set(start);
    this.clipSelected.emit(path);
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

  protected clipLabel(op: string, t: (key: string) => string): string {
    if (!op) return t('wait');
    const key = 'operations.' + op.replace('.', '_');
    const label = t(key);
    return label === key || label.endsWith('.' + key) ? op : label;
  }
}
