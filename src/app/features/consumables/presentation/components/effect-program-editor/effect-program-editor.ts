import { BreakpointObserver } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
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
import {
  lucideArrowLeft,
  lucideArrowRight,
  lucidePlus,
  lucideSettings2,
  lucideSlidersHorizontal,
  lucideTrash2,
  lucideUndo2,
  lucideX,
} from '@ng-icons/lucide';
import { TranslocoDirective } from '@jsverse/transloco';
import { Button } from '@shared/ui/button/button';
import { EditorInspectorSheet } from '@shared/ui/editor-inspector-sheet/editor-inspector-sheet';
import { InspectorAction } from '@shared/ui/inspector-action/inspector-action';
import { IconButton } from '@shared/ui/icon-button/icon-button';
import { Select } from '@shared/ui/select/select';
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
import {
  DefenseOperation,
  nextAttackShieldCues,
  ProtectAllGroups,
  protectedGroup,
  timedGroupProtection,
} from '../../forms/timeline-defense.form';
import { firstInvalidCue, invalidTimelinePanel } from '../../view-models/invalid-cue.view-model';
import { timelinePathKey } from '../../view-models/effect-timeline.view-model';
import { EffectPicker, type EffectPickerItem } from '../effect-picker/effect-picker';
import { EffectProgramField } from '../effect-program-field/effect-program-field';
import { TimelineWorkspace } from './timeline-workspace';
import { timelineEventIcon } from '../../view-models/timeline-icons.view-model';
import {
  TimelineEventRail,
  type TimelineEventRailEntry,
} from '../timeline-event-rail/timeline-event-rail';
import { EffectTimelinePreview } from '../effect-timeline-preview/effect-timeline-preview';
import type { ClipDurationChange } from '../effect-timeline-preview/timeline-duration-gesture';
import {
  fitTimelineDuration,
  timelineDurationBounds,
  type TimelineDurationBounds,
} from '../../view-models/timeline-duration.view-model';

const EditorPanel = {
  Trigger: 'trigger',
  Structure: 'structure',
  Program: 'program',
  Picker: 'picker',
  Clip: 'clip',
  Remove: 'remove',
} as const;
type EditorPanel = (typeof EditorPanel)[keyof typeof EditorPanel];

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
    IconButton,
    EditorInspectorSheet,
    TimelineEventRail,
    InspectorAction,
    Button,
    Select,
    EffectPicker,
    EffectProgramField,
    EffectTimelinePreview,
  ],
  providers: [
    TimelineWorkspace,
    provideIcons({
      lucideArrowLeft,
      lucideArrowRight,
      lucidePlus,
      lucideSettings2,
      lucideSlidersHorizontal,
      lucideTrash2,
      lucideUndo2,
      lucideX,
    }),
  ],
  templateUrl: './effect-program-editor.html',
})
export class EffectProgramEditor {
  readonly definition = input.required<EffectDefinition>();
  readonly program = input.required<EffectProgram>();
  readonly disabled = input(false);
  readonly showProgramSettings = input(true);
  readonly submitted = input(false);
  readonly validationAttempt = input(0);
  readonly messages = input<ReadonlyArray<string>>([]);
  readonly programChange = output<EffectProgram>();
  protected readonly workspace = inject(TimelineWorkspace);
  protected readonly active = computed(() => this.program().cues.at(this.workspace.activeCue()));
  protected readonly inspectorVisible = computed(
    () => this.wideInspector() || this.mobileInspector(),
  );
  protected readonly eventInspectorActive = computed(
    () =>
      this.inspectorVisible() &&
      (this.panel() === EditorPanel.Trigger || this.panel() === EditorPanel.Structure),
  );
  private readonly viewport = inject(BreakpointObserver);
  protected readonly wideInspector = toSignal(
    this.viewport.observe('(min-width: 64rem)').pipe(map(({ matches }) => matches)),
    { initialValue: this.viewport.isMatched('(min-width: 64rem)') },
  );
  protected readonly mobileInspector = signal(false);
  protected readonly selectedNode = computed(() => {
    const active = this.active();
    return active
      ? this.workspace.selectedNode(this.workspace.activeCue(), timelineNode(active['timeline']))
      : undefined;
  });
  private readonly lastRemoved = signal<RemovedTimelineStep | null>(null);
  protected readonly removableDraft = computed(() => {
    const removal = this.lastRemoved();
    return this.workspace.activeCue() === removal?.index &&
      this.active()?.['timeline'] === removal.after
      ? removal
      : null;
  });
  private readonly timedProtection = computed(() =>
    timedGroupProtection(
      this.definition(),
      this.value(this.active()?.['trigger']),
      this.program().category,
    ),
  );
  private readonly nextShield = computed(() =>
    nextAttackShieldCues(this.definition(), this.program(), this.workspace.activeCue()),
  );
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
  protected readonly panels = EditorPanel;
  protected readonly panel = signal<EditorPanel | null>(null);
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
    this.mobileInspector.set(false);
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
    this.panel.set(EditorPanel.Clip);
    this.workspace.select(index, path);
  }

  protected editClip(index: number, path: TimelinePath): void {
    this.selectBlock(index, path);
    this.openPanel(EditorPanel.Clip);
  }

  protected closePanel(restoreFocus = true): void {
    const current = this.panel();
    this.pendingTrigger.set(null);
    this.mobileInspector.set(false);
    this.panel.set(null);
    if (restoreFocus && current && this.wideInspector()) {
      if (current === EditorPanel.Remove) this.workspace.focusRemoveEvent();
      else if (current === EditorPanel.Clip)
        this.workspace.focusClip(
          this.workspace.activeCue(),
          this.workspace.selectedKey(this.workspace.activeCue()),
        );
      else
        this.workspace.focusPanelControl(
          current === EditorPanel.Structure ? EditorPanel.Trigger : current,
        );
    }
  }

  protected onSheetDismissed(): void {
    if (!this.wideInspector() && this.mobileInspector()) this.closePanel(false);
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
  protected eventEntries(
    t: (key: string, params?: Record<string, number>) => string,
  ): ReadonlyArray<TimelineEventRailEntry> {
    return this.program().cues.map((cue, index) => ({
      label: this.eventLabel(cue, index, t),
      icon: timelineEventIcon(cue),
    }));
  }

  protected panelActive(panel: EditorPanel): boolean {
    return this.inspectorVisible() && this.panel() === panel;
  }

  protected togglePanel(panel: EditorPanel): void {
    if (this.panelActive(panel) || (panel === EditorPanel.Trigger && this.eventInspectorActive())) {
      this.closePanel();
    } else {
      this.openPanel(panel);
    }
  }

  protected openPanel(panel: EditorPanel): void {
    if (this.disabled()) return;
    this.pendingTrigger.set(null);
    this.panel.set(panel);
    if (!this.wideInspector()) this.mobileInspector.set(true);
    else if (panel === EditorPanel.Remove) this.workspace.focusRemovalConfirmation();
    else this.workspace.focusPanel();
  }

  protected moveCue(offset: -1 | 1): void {
    if (this.disabled()) return;
    const panel = this.panel();
    const sheet = this.mobileInspector();
    const index = this.workspace.activeCue();
    this.arrangeCue(index, offset);
    if (this.workspace.activeCue() === index) return;
    if (panel === EditorPanel.Trigger || panel === EditorPanel.Structure) {
      this.panel.set(panel);
      this.mobileInspector.set(sheet);
      this.workspace.focusPanel();
    } else {
      this.workspace.focusNavigation(this.workspace.activeCue());
    }
  }

  protected confirmCueRemoval(index: number): void {
    if (
      this.disabled() ||
      this.panel() !== EditorPanel.Remove ||
      index !== this.workspace.activeCue()
    )
      return;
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
    if (panel) this.openPanel(panel);
    this.workspace.focusInvalidCue(panel === EditorPanel.Program ? -1 : index);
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
  protected options(trigger: string, t: (key: string) => string): Array<EffectPickerItem> {
    return [
      ...(trigger === EffectTrigger.Assignment
        ? []
        : [
            {
              value: TimelineKind.Sequence,
              label: t('sequence'),
              description: t('picker.sequenceHelp'),
            },
            {
              value: TimelineKind.Parallel,
              label: t('parallel'),
              description: t('picker.parallelHelp'),
            },
            { value: TimelineKind.Wait, label: t('wait'), description: t('picker.waitHelp') },
          ]),
      ...(this.variants()[trigger] ?? []).map(({ id }) => ({
        value: id,
        label: this.label('operations.' + id.replace('.', '_'), id, t),
        description: this.label('operationHelp.' + id.replace('.', '_'), '', t),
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
  protected addTimelineStep(index: number, trigger: string, operation: string): void {
    if (
      this.disabled() ||
      index !== this.workspace.activeCue() ||
      !operation ||
      trigger === EffectTrigger.Assignment
    )
      return;
    if (operation === DefenseOperation.ShieldNext) {
      const next = this.nextShield();
      if (!next) return;
      this.setCues(next.cues);
      this.activateCue(next.index);
      this.openPanel(EditorPanel.Structure);
      return;
    }
    const cue = this.program().cues.at(index);
    const allGroups = operation === ProtectAllGroups;
    const step = allGroups
      ? this.timedProtection()
      : this.selectable(trigger, operation)
        ? newTimelineNode(this.definition(), trigger, operation)
        : undefined;
    if (!cue || !step) return;
    const { timeline, path } = appendTimelineStep(timelineNode(cue['timeline']), step);
    this.updateCue(index, (current) => ({ ...current, timeline }));
    this.selectBlock(index, allGroups ? [...path, 0] : path);
    this.workspace.focusPanel();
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
    this.closePanel(false);
    this.lastRemoved.set({ index, path, before, after });
    this.updateCue(index, (cue) => ({ ...cue, timeline: after }));
    this.workspace.focusRemovalUndo();
  }

  protected undoRemoveClip(): void {
    const removal = this.removableDraft();
    if (this.disabled() || !removal) return;
    this.lastRemoved.set(null);
    this.updateCue(removal.index, (cue) => ({ ...cue, timeline: removal.before }));
    this.workspace.focusClip(removal.index, timelinePathKey(removal.path));
  }

  protected stepLabel(node: ProgramObject, t: (key: string) => string): string {
    const kind = this.kind(node);
    if (kind === TimelineKind.Wait) return t('wait');
    if (kind === TimelineKind.Sequence || kind === TimelineKind.Parallel) return t(kind);
    const group = protectedGroup(node);
    return group
      ? t('protectedGroup') + ' · ' + this.label('values.' + group, group, t)
      : this.label('operations.' + kind.replace('.', '_'), kind, t);
  }
  protected timelineActions(trigger: string, t: (key: string) => string): Array<EffectPickerItem> {
    const options = this.options(trigger, t).filter(
      ({ value }) => value !== TimelineKind.Sequence && value !== TimelineKind.Parallel,
    );
    const presets: Array<EffectPickerItem> = [];
    if (this.nextShield())
      presets.push({
        value: DefenseOperation.ShieldNext,
        label: t('operations.defense_shieldNext'),
        description: t('operationHelp.defense_shieldNext'),
      });
    if (this.timedProtection())
      presets.push({
        value: ProtectAllGroups,
        label: t('picker.protectAll'),
        description: t('picker.protectAllHelp'),
      });
    return [...presets, ...options];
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
