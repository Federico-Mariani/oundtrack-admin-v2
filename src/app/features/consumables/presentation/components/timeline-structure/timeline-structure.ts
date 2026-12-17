import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { provideIcons } from '@ng-icons/core';
import { lucideArrowUp, lucideArrowDown, lucideTrash2 } from '@ng-icons/lucide';
import { Button } from '@shared/ui/button/button';
import { IconButton } from '@shared/ui/icon-button/icon-button';
import { InspectorAction } from '@shared/ui/inspector-action/inspector-action';
import type { ProgramObject } from '../../../domain/models/effect-program.model';
import {
  TimelineKind,
  TimelineGroups,
  timelineChildren,
  moveTimelineEntry,
  type TimelinePath,
} from '../../forms/effect-timeline.form';
import { type TimelineClip, timelinePathKey } from '../../view-models/effect-timeline.view-model';
import { translatedOperation } from '../../view-models/effect-feedback.view-model';
import { EffectPicker, type EffectPickerItem } from '../effect-picker/effect-picker';

@Component({
  selector: 'app-timeline-structure',
  templateUrl: './timeline-structure.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgTemplateOutlet,
    TranslocoDirective,
    EffectPicker,
    Button,
    IconButton,
    InspectorAction,
  ],
  providers: [provideIcons({ lucideArrowUp, lucideArrowDown, lucideTrash2 })],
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
  readonly reordered = output<{ path: TimelinePath; node: ProgramObject }>();
  readonly removed = output<TimelinePath>();
  readonly edit = output<TimelinePath>();
  protected readonly pathKey = timelinePathKey;
  protected readonly kinds = TimelineKind;
  protected readonly children = timelineChildren;
  protected readonly label = translatedOperation;

  protected group(entry: ProgramObject): string | undefined {
    return TimelineGroups.find((group) => Object.hasOwn(entry, group));
  }
  protected reorder(
    entry: ProgramObject,
    path: TimelinePath,
    group: string,
    index: number,
    direction: -1 | 1,
  ): void {
    if (this.disabled()) return;
    const children = timelineChildren(entry);
    const next = moveTimelineEntry(children, index, direction);
    if (next !== children) this.reordered.emit({ path, node: { ...entry, [group]: next } });
  }
}
