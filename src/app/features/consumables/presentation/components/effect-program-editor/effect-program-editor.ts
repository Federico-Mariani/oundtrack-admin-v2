import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { Button } from '@shared/ui/button/button';
import { Select } from '@shared/ui/select/select';
import type { SelectItem } from '@shared/interfaces/select-item';
import type {
  EffectDefinition,
  ProgramSchema,
} from '../../../domain/models/effect-definition.model';
import {
  EffectTrigger,
  type EffectProgram,
  type ProgramObject,
  type ProgramValue,
} from '../../../domain/models/effect-program.model';
import { resolveSchema } from '../../../domain/policies/effect-program-schema.policy';
import {
  appendTimelineStep,
  changeTimelineTrigger,
  editTimeline,
  moveTimelineEntry,
  newTimelineNode,
  numberOrZero,
  timelineChildren,
  timelineChoices,
  TimelineGroups,
  TimelineKind,
  timelineLength,
  timelineNode,
  type TimelinePath,
  withOptionalField,
} from '../../forms/effect-timeline.form';
import { timelinePathKey } from '../../view-models/effect-timeline.view-model';
import { EffectProgramField } from '../effect-program-field/effect-program-field';
import { TimelineWorkspace } from './timeline-workspace';
import { EffectTimelinePreview } from '../effect-timeline-preview/effect-timeline-preview';

interface TimelineEditorField {
  readonly key: string;
  readonly schema: ProgramSchema;
  readonly inParams: boolean;
}

@Component({
  selector: 'app-effect-program-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgTemplateOutlet,
    TranslocoDirective,
    Button,
    Select,
    EffectProgramField,
    EffectTimelinePreview,
  ],
  providers: [TimelineWorkspace],
  templateUrl: './effect-program-editor.html',
})
export class EffectProgramEditor {
  readonly definition = input.required<EffectDefinition>();
  readonly program = input.required<EffectProgram>();
  readonly disabled = input(false);
  readonly submitted = input(false);
  readonly messages = input<ReadonlyArray<string>>([]);
  readonly programChange = output<EffectProgram>();
  protected readonly workspace = inject(TimelineWorkspace);
  protected readonly triggers = EffectTrigger;
  protected readonly fields = computed(() => this.definition().schema.properties ?? {});
  protected readonly conditions = computed(() => {
    const root = this.definition().schema;
    return Object.entries(root.$defs?.['cue']?.properties?.['when']?.properties ?? {}).map(
      ([key, schema]) => ({ key, schema: resolveSchema(root, schema) }),
    );
  });
  protected readonly offsetSchema = computed(() => this.definition().schema.$defs?.['time'] ?? {});
  protected readonly node = timelineNode;
  protected readonly children = timelineChildren;
  protected readonly length = timelineLength;
  protected readonly number = numberOrZero;
  protected readonly value = (entry: ProgramValue | undefined): string =>
    typeof entry === 'string' ? entry : '';
  protected readonly variants = computed(() =>
    Object.fromEntries(
      Object.values(EffectTrigger).map((trigger) => [
        trigger,
        timelineChoices(this.definition(), trigger, this.program().category),
      ]),
    ),
  );
  protected group(node: ProgramObject): (typeof TimelineGroups)[number] | undefined {
    return TimelineGroups.find((group) => Object.hasOwn(node, group));
  }
  protected kind(node: ProgramObject): string {
    return (
      this.group(node) ??
      (Object.hasOwn(node, 'waitMs') ? TimelineKind.Wait : this.value(node['op']))
    );
  }
  protected options(trigger: string, t: (key: string) => string): Array<SelectItem> {
    return [
      ...(trigger === EffectTrigger.Assignment
        ? []
        : [
            { value: TimelineKind.Sequence, label: t('sequence') },
            { value: TimelineKind.Parallel, label: t('parallel') },
            { value: TimelineKind.Wait, label: t('wait') },
          ]),
      ...(this.variants()[trigger] ?? []).map(({ id }) => ({
        value: id,
        label: this.label('operations.' + id.replace('.', '_'), id, t),
      })),
    ];
  }
  protected childPath(path: TimelinePath, child: number): TimelinePath {
    return [...path, child];
  }
  protected selectable(trigger: string, kind: string): boolean {
    return (
      (trigger !== EffectTrigger.Assignment &&
        Object.values(TimelineKind).some((entry) => entry === kind)) ||
      (this.variants()[trigger] ?? []).some((variant) => variant.id === kind)
    );
  }
  protected fieldLabel(key: string, translate: (key: string) => string): string {
    return this.label('fields.' + key, key, translate);
  }
  protected nodeFields(node: ProgramObject, trigger: string): Array<TimelineEditorField> {
    const kind = this.kind(node);
    if (kind === TimelineKind.Wait)
      return [{ key: TimelineKind.Wait, schema: this.offsetSchema(), inParams: false }];
    const root = this.definition().schema;
    const schema = (this.variants()[trigger] ?? []).find(({ id }) => id === kind)?.schema;
    return Object.entries(schema?.properties ?? {}).flatMap<TimelineEditorField>(([key, field]) => {
      if (key === 'params') {
        return Object.entries(resolveSchema(root, field).properties ?? {}).map(([param, def]) => ({
          key: param,
          schema: resolveSchema(root, def),
          inParams: true,
        }));
      }
      const resolved = resolveSchema(root, field);
      return resolved.const === undefined ? [{ key, schema: resolved, inParams: false }] : [];
    });
  }
  protected chooseCategory(value: ProgramValue | undefined): void {
    if (typeof value === 'string') this.programChange.emit({ ...this.program(), category: value });
  }
  protected choosePriority(value: ProgramValue | undefined): void {
    const next = typeof value === 'number' ? value : NaN;
    this.programChange.emit({ ...this.program(), priority: next });
  }
  protected addCue(): void {
    const index = this.program().cues.length;
    this.setCues([
      ...this.program().cues,
      { trigger: EffectTrigger.Round, timeline: { sequence: [] } },
    ]);
    this.workspace.jumpToStage(index);
  }
  protected readonly pathKey = timelinePathKey;
  protected closeInspector(index: number): void {
    this.workspace.clear();
    this.workspace.jumpToStage(index);
  }
  protected addTimelineStep(index: number, trigger: string, operation: string): void {
    if (!operation || trigger === EffectTrigger.Assignment || !this.selectable(trigger, operation))
      return;
    const cue = this.program().cues.at(index);
    if (!cue) return;
    const step = newTimelineNode(this.definition(), trigger, operation);
    const { timeline, path } = appendTimelineStep(timelineNode(cue['timeline']), step);
    this.updateCue(index, (current) => ({ ...current, timeline }));
    this.workspace.select(index, path);
  }
  protected stepLabel(node: ProgramObject, t: (key: string) => string): string {
    const kind = this.kind(node);
    return kind === TimelineKind.Wait
      ? t('wait')
      : this.label('operations.' + kind.replace('.', '_'), kind, t);
  }
  protected timelineActions(trigger: string, t: (key: string) => string): Array<SelectItem> {
    return this.options(trigger, t).filter(
      ({ value }) => value !== TimelineKind.Sequence && value !== TimelineKind.Parallel,
    );
  }
  protected changeTrigger(index: number, cue: ProgramObject, trigger: string): void {
    this.workspace.clear();
    this.updateCue(index, () =>
      changeTimelineTrigger(this.definition(), cue, trigger, this.program().category),
    );
  }
  protected setCueField(
    index: number,
    key: string,
    value: ProgramValue | undefined,
    condition = false,
  ): void {
    this.updateCue(index, (cue) => {
      if (!condition) return withOptionalField(cue, key, value);
      const when = withOptionalField(timelineNode(cue['when']), key, value);
      return withOptionalField(cue, 'when', Object.keys(when).length ? when : undefined);
    });
  }
  protected arrangeCue(index: number, direction: number): void {
    this.workspace.clear();
    const cues = this.program().cues;
    this.setCues(
      direction ? moveTimelineEntry(cues, index, direction) : cues.filter((_, i) => i !== index),
    );
  }
  protected replaceNode(index: number, path: TimelinePath, trigger: string, kind: string): void {
    this.workspace.clear();
    this.editNode(index, path, (node) =>
      newTimelineNode(this.definition(), trigger, kind, this.kind(node) ? node : undefined),
    );
  }
  protected setNodeField(
    index: number,
    path: TimelinePath,
    key: string,
    value: ProgramValue | undefined,
    inParams: boolean,
  ): void {
    this.editNode(index, path, (node) =>
      inParams
        ? { ...node, params: withOptionalField(timelineNode(node['params']), key, value) }
        : withOptionalField(node, key, value),
    );
  }
  protected addChild(index: number, path: TimelinePath, group: string): void {
    this.editNode(index, path, (node) => ({ ...node, [group]: [...timelineChildren(node), {}] }));
  }
  protected arrangeChild(
    index: number,
    path: TimelinePath,
    group: string,
    child: number,
    direction: number,
  ): void {
    this.workspace.clear();
    this.editNode(index, path, (node) => {
      const children = timelineChildren(node);
      return {
        ...node,
        [group]: direction
          ? moveTimelineEntry(children, child, direction)
          : children.filter((_, i) => i !== child),
      };
    });
  }
  protected childTime(
    node: ProgramObject,
    children: ReadonlyArray<ProgramObject>,
    index: number,
    start: number,
  ): number {
    return this.group(node) === TimelineKind.Sequence
      ? children.slice(0, index).reduce((time, child) => time + timelineLength(child), start)
      : start;
  }
  private label(path: string, fallback: string, t: (key: string) => string): string {
    const translated = t(path);
    return translated === path || translated.endsWith('.' + path) ? fallback : translated;
  }
  private editNode(
    index: number,
    path: TimelinePath,
    edit: (node: ProgramObject) => ProgramObject,
  ): void {
    this.updateCue(index, (cue) => ({
      ...cue,
      timeline: editTimeline(timelineNode(cue['timeline']), path, edit),
    }));
  }
  private updateCue(index: number, edit: (cue: ProgramObject) => ProgramObject): void {
    this.setCues(this.program().cues.map((cue, i) => (i === index ? edit(cue) : cue)));
  }
  private setCues(cues: ReadonlyArray<ProgramObject>): void {
    this.programChange.emit({ ...this.program(), cues });
  }
}
