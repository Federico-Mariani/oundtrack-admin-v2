import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucidePlus,
  lucideArrowUp,
  lucideArrowDown,
  lucideChevronLeft,
  lucideChevronRight,
  lucideTrash2,
} from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { LocaleFormatService } from '@app/core/i18n/language/locale-format.service';
import { Button } from '@shared/ui/button/button';
import { IconButton } from '@shared/ui/icon-button/icon-button';
import type { ProgramObject } from '../../../domain/models/effect-program.model';
import {
  timelineChildren,
  moveTimelineEntry,
  type TimelinePath,
} from '../../forms/effect-timeline.form';
import type { TimelineClip } from '../../view-models/effect-timeline.view-model';
import { translatedOperation } from '../../view-models/effect-feedback.view-model';
import { firstOrderPath, timelineOrder } from '../../view-models/timeline-order.view-model';
import { effectIcon, timelineIcons } from '../../view-models/timeline-icons.view-model';
import { TimingChoice } from '../timing-choice/timing-choice';
import { EffectPicker, type EffectPickerItem } from '../effect-picker/effect-picker';

@Component({
  selector: 'app-timeline-structure',
  templateUrl: './timeline-structure.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoDirective, EffectPicker, Button, IconButton, TimingChoice, HlmButton, NgIcon],
  providers: [
    provideIcons({
      ...timelineIcons,
      lucidePlus,
      lucideArrowUp,
      lucideArrowDown,
      lucideChevronLeft,
      lucideChevronRight,
      lucideTrash2,
    }),
  ],
  host: { class: 'block min-w-0' },
})
export class TimelineStructure {
  readonly root = input.required<ProgramObject>();
  readonly clips = input.required<ReadonlyMap<string, TimelineClip>>();
  readonly options = input.required<ReadonlyArray<EffectPickerItem>>();
  readonly categories = input.required<Readonly<Record<string, string>>>();
  readonly selectedKey = input<string | null>(null);
  readonly disabled = input(false);
  readonly submitted = input(false);
  readonly replace = output<{ path: TimelinePath; kind: string }>();
  readonly append = output<{ path: TimelinePath; group: string; kind: string }>();
  readonly add = output();
  readonly reordered = output<{ path: TimelinePath; node: ProgramObject }>();
  readonly removed = output<TimelinePath>();
  readonly edit = output<TimelinePath>();
  private readonly format = inject(LocaleFormatService);
  private readonly opened = signal<TimelinePath | null>(null);
  protected readonly initial = computed(() => firstOrderPath(this.root()));
  protected readonly path = computed(() => this.opened() ?? this.initial());
  protected readonly order = computed(() => timelineOrder(this.root(), this.path(), this.clips()));
  protected readonly seconds = (ms: number): string => this.format.decimal(ms / 1000);
  protected readonly label = translatedOperation;
  protected readonly icon = effectIcon;

  protected visit(path: TimelinePath, heading: HTMLElement): void {
    this.opened.set(path);
    heading.focus();
  }

  protected reorder(index: number, direction: -1 | 1): void {
    const { parent, timing } = this.order();
    if (this.disabled() || !timing) return;
    const children = timelineChildren(parent);
    const next = moveTimelineEntry(children, index, direction);
    if (next !== children)
      this.reordered.emit({ path: this.path(), node: { ...parent, [timing]: next } });
  }
}
