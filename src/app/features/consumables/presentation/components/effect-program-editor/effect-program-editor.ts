import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideTrash2 } from '@ng-icons/lucide';
import { TranslocoDirective } from '@jsverse/transloco';
import { ActionMenuButton } from '@shared/ui/action-menu/action-menu-button';
import type { ActionMenuItem } from '@shared/ui/action-menu/action-menu-item';
import { Button } from '@shared/ui/button/button';
import { IconButton } from '@shared/ui/icon-button/icon-button';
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
  removeTimelineStep,
  newTimelineNode,
  numberOrZero,
  requiresTriggerConfirmation,
  timelineChildren,
  timelineEntryAt,
  timelineChoices,
  TimelineGroups,
  TimelineKind,
  timelineLength,
  timelineNode,
  type TimelinePath,
  withOptionalField,
} from '../../forms/effect-timeline.form';
import { firstInvalidCue, invalidTimelinePanel } from '../../view-models/invalid-cue.view-model';
import { timelinePathKey } from '../../view-models/effect-timeline.view-model';
import { EffectPicker } from '../effect-picker/effect-picker';
import { EffectProgramField } from '../effect-program-field/effect-program-field';
import { TimelineWorkspace } from './timeline-workspace';
import { TimelineEventOverflow } from './timeline-event-overflow';
import { EffectTimelinePreview } from '../effect-timeline-preview/effect-timeline-preview';
import type { ClipDurationChange } from '../effect-timeline-preview/timeline-duration-gesture';
import {
  fitTimelineDuration,
  timelineDurationBounds,
  type TimelineDurationBounds,
} from '../../view-models/timeline-duration.view-model';

const CueAction = {
  Trigger: 'trigger',
  Structure: 'structure',
  Program: 'program',
  Earlier: 'earlier',
  Later: 'later',
  Remove: 'remove',
} as const;
type CueAction = (typeof CueAction)[keyof typeof CueAction];

interface RemovedTimelineStep {
  readonly index: number;
  readonly path: TimelinePath;
  readonly before: ProgramObject;
  readonly after: ProgramObject;
}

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
    ActionMenuButton,
    IconButton,
    TimelineEventOverflow,
    Button,
    Select,
    EffectPicker,
    EffectProgramField,
    EffectTimelinePreview,
  ],
  providers: [TimelineWorkspace, provideIcons({ lucideTrash2 })],
  templateUrl: './effect-program-editor.html',
})
export class EffectProgramEditor {
  readonly definition = input.required<EffectDefinition>();
  readonly program = input.required<EffectProgram>();
  readonly disabled = input(false);
  readonly submitted = input(false);
  readonly validationAttempt = input(0);
  readonly messages = input<ReadonlyArray<string>>([]);
  readonly programChange = output<EffectProgram>();
  protected readonly workspace = inject(TimelineWorkspace);
  protected readonly active = computed(() => this.program().cues.at(this.workspace.activeCue()));
  protected readonly pendingRemoval = signal(false);
  private readonly lastRemoved = signal<RemovedTimelineStep | null>(null);
  protected readonly removableDraft = computed(() => {
    const removal = this.lastRemoved();
    return this.workspace.activeCue() === removal?.index &&
      this.active()?.['timeline'] === removal.after
      ? removal
      : null;
  });
  protected readonly durationLimits = computed(() => {
    const trigger = this.value(this.active()?.['trigger']);
    const definition = this.definition().schema;
    const limits = new Map<string, TimelineDurationBounds>();
    const wait = timelineDurationBounds(definition, this.offsetSchema());
    if (wait) limits.set('', wait);
    for (const { id, schema } of this.variants()[trigger] ?? []) {
      const bounds = timelineDurationBounds(definition, schema.properties?.['durationMs']);
      if (bounds) limits.set(id, bounds);
    }
    return limits;
  });
  protected readonly pendingTrigger = signal<string | null>(null);
  protected readonly action = CueAction;
  protected readonly panel = signal<CueAction | null>(null);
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
  constructor() {
    effect(() => {
      if (!this.validationAttempt()) return;
      untracked(() => {
        this.selectInvalidCue();
      });
    });
  }
  protected switchEvent(index: number): void {
    if (index !== this.workspace.activeCue()) this.activateCue(index);
  }
  private activateCue(index: number): void {
    this.pendingRemoval.set(false);
    this.pendingTrigger.set(null);
    this.panel.set(null);
    this.workspace.selectCue(index);
  }
  protected triggerLabel(trigger: string, t: (key: string) => string): string {
    switch (trigger) {
      case EffectTrigger.Round:
        return t('round');
      case EffectTrigger.Hint:
        return t('hint');
      case EffectTrigger.Assignment:
        return t('assignment');
      default:
        return t('trigger');
    }
  }
  protected selectBlock(index: number, path: TimelinePath): void {
    this.pendingTrigger.set(null);
    this.panel.set(null);
    this.workspace.select(index, path);
  }
  protected closePanel(index: number): void {
    this.pendingTrigger.set(null);
    this.panel.set(null);
    this.workspace.focusNavigation(index);
  }
  protected eventLabel(
    cue: ProgramObject,
    index: number,
    t: (key: string, params?: Record<string, number>) => string,
  ): string {
    return (
      t('cue', { number: index + 1 }) + ' · ' + this.triggerLabel(this.value(cue['trigger']), t)
    );
  }
  protected cueMenu(index: number, t: (key: string) => string): Array<ActionMenuItem<CueAction>> {
    return [
      { value: CueAction.Trigger, label: t('workspace.cueSettings') },
      ...(this.active()?.['trigger'] === EffectTrigger.Assignment
        ? []
        : [{ value: CueAction.Structure, label: t('workspace.structure') }]),
      { value: CueAction.Program, label: t('workspace.programSettings') },
      { value: CueAction.Earlier, label: t('up'), disabled: index === 0 },
      {
        value: CueAction.Later,
        label: t('down'),
        disabled: index >= this.program().cues.length - 1,
      },
      { value: CueAction.Remove, label: t('removeCue'), destructive: true },
    ];
  }
  protected chooseCueAction(index: number, action: CueAction): void {
    this.pendingTrigger.set(null);
    if (action === CueAction.Remove) {
      this.requestCueRemoval();
    } else if (action === CueAction.Earlier || action === CueAction.Later) {
      this.arrangeCue(index, action === CueAction.Earlier ? -1 : 1);
    } else {
      this.pendingRemoval.set(false);
      this.workspace.clear();
      this.panel.set(action);
      this.workspace.focusPanel();
    }
  }
  protected requestCueRemoval(): void {
    if (this.disabled() || !this.active()) return;
    this.pendingTrigger.set(null);
    this.pendingRemoval.set(true);
    this.workspace.focusRemovalConfirmation();
  }

  protected cancelCueRemoval(): void {
    this.pendingRemoval.set(false);
    this.workspace.focusRemoveEvent();
  }

  protected confirmCueRemoval(index: number): void {
    if (this.disabled() || !this.pendingRemoval() || index !== this.workspace.activeCue()) return;
    this.pendingRemoval.set(false);
    this.arrangeCue(index, 0);
    this.workspace.focusNavigation(this.workspace.activeCue());
  }
  private selectInvalidCue(): void {
    const program = this.program();
    const definition = this.definition();
    const index = firstInvalidCue(program, definition);
    const panel = invalidTimelinePanel(program, definition, index);
    if (index >= 0) this.activateCue(index);
    this.workspace.clear();
    this.panel.set(panel);
    this.workspace.focusInvalidCue(panel === CueAction.Program ? -1 : index);
  }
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
  protected fieldLabel(node: ProgramObject, key: string, t: (key: string) => string): string {
    const standard = this.label('fields.' + key, key, t);
    const operation = this.value(node['op']);
    if (key !== 'value' || !operation) return standard;
    return this.label('operationValues.' + operation.replace('.', '_'), standard, t);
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
    this.activateCue(index);
    this.workspace.jumpToStage(index);
  }
  protected readonly pathKey = timelinePathKey;
  protected closeInspector(index: number): void {
    const key = this.workspace.selectedKey(index);
    this.workspace.clear();
    this.workspace.focusClip(index, key);
  }
  protected addTimelineStep(index: number, trigger: string, operation: string): void {
    if (!operation || trigger === EffectTrigger.Assignment || !this.selectable(trigger, operation))
      return;
    const cue = this.program().cues.at(index);
    if (!cue) return;
    const step = newTimelineNode(this.definition(), trigger, operation);
    const { timeline, path } = appendTimelineStep(timelineNode(cue['timeline']), step);
    this.updateCue(index, (current) => ({ ...current, timeline }));
    this.selectBlock(index, path);
  }
  protected changeClipDuration(index: number, change: ClipDurationChange): void {
    const root = timelineNode(this.program().cues.at(index)?.['timeline']);
    if (this.disabled() || !timelineEntryAt(root, change.path)) return;
    this.editNode(index, change.path, (node) => {
      const wait = this.kind(node) === TimelineKind.Wait;
      const bounds = this.durationLimits().get(wait ? '' : this.value(node['op']));
      return bounds
        ? {
            ...node,
            [wait ? TimelineKind.Wait : 'durationMs']: fitTimelineDuration(
              change.durationMs,
              bounds,
            ),
          }
        : node;
    });
  }

  protected removeClip(index: number, path: TimelinePath): void {
    if (this.disabled()) return;
    const before = timelineNode(this.program().cues.at(index)?.['timeline']);
    const after = removeTimelineStep(before, path);
    if (before === after) return;
    this.workspace.clear();
    this.lastRemoved.set({ index, path, before, after });
    this.updateCue(index, (cue) => ({ ...cue, timeline: after }));
    this.workspace.focusRemovalUndo();
  }

  protected undoRemoveClip(removal: RemovedTimelineStep): void {
    if (this.disabled() || this.removableDraft() !== removal) return;
    this.lastRemoved.set(null);
    this.updateCue(removal.index, (cue) => ({ ...cue, timeline: removal.before }));
    this.workspace.focusClip(removal.index, timelinePathKey(removal.path));
  }

  protected stepLabel(node: ProgramObject, t: (key: string) => string): string {
    const kind = this.kind(node);
    if (kind === TimelineKind.Wait) return t('wait');
    if (kind === TimelineKind.Sequence || kind === TimelineKind.Parallel) return t(kind);
    return this.label('operations.' + kind.replace('.', '_'), kind, t);
  }
  protected timelineActions(trigger: string, t: (key: string) => string): Array<SelectItem> {
    return this.options(trigger, t).filter(
      ({ value }) => value !== TimelineKind.Sequence && value !== TimelineKind.Parallel,
    );
  }
  protected requestTrigger(index: number, cue: ProgramObject, trigger: string): void {
    if (this.disabled() || cue['trigger'] === trigger) return;
    if (requiresTriggerConfirmation(cue, trigger)) {
      this.pendingTrigger.set(trigger);
      this.workspace.focusTriggerConfirmation();
      return;
    }
    this.applyTrigger(index, cue, trigger);
  }
  protected cancelTrigger(): void {
    this.pendingTrigger.set(null);
    this.workspace.focusTrigger();
  }
  protected confirmTrigger(index: number, cue: ProgramObject): void {
    const trigger = this.pendingTrigger();
    if (trigger && !this.disabled()) {
      this.applyTrigger(index, cue, trigger);
      this.workspace.focusTrigger();
    }
  }
  private applyTrigger(index: number, cue: ProgramObject, trigger: string): void {
    this.pendingTrigger.set(null);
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
  private arrangeCue(index: number, direction: number): void {
    this.workspace.clear();
    const cues = this.program().cues;
    const next = direction
      ? moveTimelineEntry(cues, index, direction)
      : cues.filter((_, i) => i !== index);
    if (next === cues) return;
    this.setCues(next);
    this.activateCue(Math.max(0, Math.min(next.length - 1, index + direction)));
  }
  protected replaceNode(index: number, path: TimelinePath, trigger: string, kind: string): void {
    if (this.disabled() || !this.selectable(trigger, kind)) return;
    this.workspace.clear();
    this.editNode(index, path, (node) =>
      this.kind(node) === kind
        ? node
        : newTimelineNode(this.definition(), trigger, kind, this.kind(node) ? node : undefined),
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
