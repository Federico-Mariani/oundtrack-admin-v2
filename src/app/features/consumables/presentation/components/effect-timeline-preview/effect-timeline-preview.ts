import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import type { ProgramObject } from '../../../domain/models/effect-program.model';
import type { TimelinePath } from '../../forms/effect-timeline.form';
import { effectTimelineView } from '../../view-models/effect-timeline.view-model';

const clipTones: Readonly<Record<string, string>> = {
  audio: 'border-s-[var(--chart-2)]',
  poster: 'border-s-[var(--chart-1)]',
  hints: 'border-s-[var(--chart-3)]',
  timer: 'border-s-[var(--chart-4)]',
  choices: 'border-s-[var(--chart-4)]',
  defense: 'border-s-[var(--chart-5)]',
};

@Component({
  selector: 'app-effect-timeline-preview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe, TranslocoDirective],
  templateUrl: './effect-timeline-preview.html',
})
export class EffectTimelinePreview {
  readonly timeline = input.required<ProgramObject>();
  readonly offset = input(0);
  readonly selectedKey = input<string | null>(null);
  readonly disabled = input(false);
  readonly clipSelected = output<TimelinePath>();
  protected readonly view = computed(() => effectTimelineView(this.timeline(), this.offset()));
  protected readonly cursor = signal(0);
  protected readonly cursorMs = computed(() => (this.cursor() * this.view().duration) / 1000);

  protected moveCursor(event: Event): void {
    if (event.target instanceof HTMLInputElement) this.cursor.set(event.target.valueAsNumber);
  }

  protected selectClip(path: TimelinePath, start: number): void {
    this.cursor.set(Math.min(1000, Math.ceil((start / this.view().duration) * 1000)));
    this.clipSelected.emit(path);
  }

  protected clipTone(op: string): string {
    return clipTones[op.split('.')[0]] ?? '';
  }

  protected clipLabel(op: string, t: (key: string) => string): string {
    if (!op) return t('wait');
    const key = 'operations.' + op.replace('.', '_');
    const label = t(key);
    return label === key || label.endsWith('.' + key) ? op : label;
  }
}
