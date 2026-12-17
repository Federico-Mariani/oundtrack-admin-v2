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
  lucidePlay,
  lucideSettings2,
  lucideSlidersHorizontal,
  lucideTrash2,
  lucideUndo2,
  lucideX,
} from '@ng-icons/lucide';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { Button } from '@shared/ui/button/button';
import { EditorInspectorSheet } from '@shared/ui/editor-inspector-sheet/editor-inspector-sheet';
import { InspectorAction } from '@shared/ui/inspector-action/inspector-action';
import { IconButton } from '@shared/ui/icon-button/icon-button';
import { LocaleFormatService } from '@app/core/i18n/language/locale-format.service';
import { CueActivation } from '../cue-activation/cue-activation';
import { EffectSample } from '../effect-sample/effect-sample';
import { cueSummary } from '../../view-models/cue-summary.view-model';
import { effectWarning, translatedOperation } from '../../view-models/effect-feedback.view-model';
import type { EffectDefinition } from '../../../domain/models/effect-definition.model';
import {
  EffectTrigger,
  type EffectProgram,
  type ProgramObject,
  type ProgramValue,
} from '../../../domain/models/effect-program.model';
import {
  effectParameters,
  type EffectParameter,
} from '../../view-models/effect-parameters.view-model';
import {
  insertTimelineStep,
  groupTiming,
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
import {
  firstInvalidCue,
  invalidClipPath,
  invalidTimelinePanel,
} from '../../view-models/invalid-cue.view-model';
import { effectTimelineView, timelinePathKey } from '../../view-models/effect-timeline.view-model';
import { EffectPicker, type EffectPickerItem } from '../effect-picker/effect-picker';
import { EffectProgramField } from '../effect-program-field/effect-program-field';
import { ClipAction, clipShortcut, type ClipCommand } from '../effect-timeline-preview/clip-action';
import {
  reorderTrackClip,
  moveTimelineClip,
  type ClipPosition,
  type TimelineEdit,
} from '../../forms/timeline-tracks.form';
import {
  programIssue,
  TimelineLimitIssue,
} from '../../../domain/policies/effect-program-validation.policy';
import { NotificationService } from '@app/core/notifications/notification.service';
import { TimelineWorkspace } from './timeline-workspace';
import { timelineEventIcon } from '../../view-models/timeline-icons.view-model';
import {
  TimelineEventRail,
  type TimelineEventRailEntry,
} from '../timeline-event-rail/timeline-event-rail';
import { EffectTimelinePreview } from '../effect-timeline-preview/effect-timeline-preview';
import type { ClipDurationChange } from '../effect-timeline-preview/timeline-gesture';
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
  Preview: 'preview',
} as const;
type EditorPanel = (typeof EditorPanel)[keyof typeof EditorPanel];

interface TimelineChange {
  readonly index: number;
  readonly path: TimelinePath;
  readonly before: ProgramObject;
  readonly after: ProgramObject;
}

@Component({
  selector: 'app-effect-program-editor',
  host: { '(keydown)': 'shortcut($event)' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgTemplateOutlet,
    TranslocoDirective,
    IconButton,
    EditorInspectorSheet,
    TimelineEventRail,
    InspectorAction,
    Button,
    CueActivation,
    EffectSample,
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
      lucidePlay,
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
  private readonly lastChange = signal<TimelineChange | null>(null);
  protected readonly undoableEdit = computed(() => {
    const removal = this.lastChange();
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
  protected readonly format = inject(LocaleFormatService);
  protected readonly seconds = (ms: number): string => this.format.decimal(ms / 1000);
  protected readonly summary = cueSummary;
  protected readonly feedback = effectWarning;
  private readonly notifications = inject(NotificationService);
  private readonly i18n = inject(TranslocoService);
  private readonly clipboard = signal<ProgramObject | null>(null);
  protected readonly canPaste = computed(() => {
    const entry = this.clipboard();
    const trigger = this.value(this.active()?.['trigger']);
    return (
      !!entry &&
      !!trigger &&
      trigger !== EffectTrigger.Assignment &&
      this.selectable(trigger, this.kind(entry))
    );
  });
  private readonly alongside = signal(false);
  protected readonly parallelAnchor = computed(() =>
    this.alongside() ? this.selectedClip() : undefined,
  );
  readonly visible = input(true);
  protected readonly view = computed(() =>
    effectTimelineView(
      timelineNode(this.active()?.['timeline']),
      numberOrZero(this.active()?.['atMs']),
    ),
  );
  protected readonly selectedClip = computed(() => {
    const key = this.workspace.selectedKey(this.workspace.activeCue());
    return this.view().clips.find((clip) => clip.key === key);
  });
  protected readonly offsetSchema = computed(() => this.definition().schema.$defs?.['time'] ?? {});
  protected readonly node = timelineNode;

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
    if (index === this.workspace.activeCue()) return;
    this.activateCue(index);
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
    if (this.wideInspector()) this.workspace.resetInspectorScroll();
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
      else this.workspace.focusPanelControl(current);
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
    if (this.panelActive(panel)) {
      this.closePanel();
    } else {
      this.openPanel(panel);
    }
  }

  protected openPanel(panel: EditorPanel): void {
    if (this.disabled()) return;
    this.pendingTrigger.set(null);
    this.alongside.set(false);
    this.panel.set(panel);
    if (!this.wideInspector()) this.mobileInspector.set(true);
    if (panel === EditorPanel.Remove) this.workspace.focusRemovalConfirmation();
    else this.workspace.focusPanel();
  }

  protected openParallelPicker(): void {
    if (!this.selectedClip() || this.disabled()) return;
    this.openPanel(EditorPanel.Picker);
    this.alongside.set(true);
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
    const path =
      panel === EditorPanel.Structure ? invalidClipPath(program, definition, index) : undefined;
    if (path) this.editClip(index, path);
    else if (
      panel === EditorPanel.Structure &&
      this.active()?.['trigger'] !== EffectTrigger.Assignment
    ) {
      if (!this.view().clips.length) this.openPanel(EditorPanel.Picker);
      else this.closePanel(false);
    } else if (panel) this.openPanel(panel);
    this.workspace.focusInvalidCue(panel === EditorPanel.Program ? -1 : index);
  }
  protected readonly group = groupTiming;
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
        : [{ value: TimelineKind.Wait, label: t('wait'), description: t('picker.waitHelp') }]),
      ...(this.variants()[trigger] ?? []).map(({ id }) => ({
        value: id,
        label: this.label('operations.' + id.replace('.', '_'), id, t),
        description: this.label('operationHelp.' + id.replace('.', '_'), '', t),
      })),
    ];
  }
  protected selectable(trigger: string, kind: string): boolean {
    return (
      (trigger !== EffectTrigger.Assignment &&
        Object.values(TimelineKind).some((entry) => entry === kind)) ||
      (this.variants()[trigger] ?? []).some((variant) => variant.id === kind)
    );
  }
  protected operationHelp(entry: ProgramObject, t: (key: string) => string): string {
    const kind = this.kind(entry);
    return kind === TimelineKind.Wait
      ? t('picker.waitHelp')
      : this.label('operationHelp.' + kind.replace('.', '_'), '', t);
  }

  protected nodeFields(node: ProgramObject, trigger: string): ReadonlyArray<EffectParameter> {
    const schema = (this.variants()[trigger] ?? []).find(
      ({ id }) => id === this.kind(node),
    )?.schema;
    return effectParameters(this.definition().schema, schema, node);
  }
  protected readonly clipParameters = computed(() => {
    const trigger = this.value(this.active()?.['trigger']);
    return new Map(
      this.view().clips.map((clip) => [clip.key, this.nodeFields(clip.node, trigger)]),
    );
  });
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
    this.openPanel(EditorPanel.Trigger);
  }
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
    const root = timelineNode(cue['timeline']);
    const anchor = this.parallelAnchor();
    const placement = anchor
      ? insertTimelineStep(root, anchor.path, step, TimelineKind.Parallel)
      : appendTimelineStep(root, step);
    if (!placement) return;
    const { timeline, path } = placement;
    const selection = allGroups ? [...path, 0] : path;
    if (!this.commitLayout({ timeline, path: selection })) return;
    if (!this.wideInspector()) this.openPanel(EditorPanel.Clip);
  }
  protected shortcut(event: KeyboardEvent): void {
    if (this.disabled() || !this.visible() || this.mobileInspector()) return;
    const action = clipShortcut(event);
    const key =
      event.target instanceof HTMLElement ? event.target.dataset['timelineClip'] : undefined;
    const clip = key ? this.view().clips.find((item) => item.key === key) : this.selectedClip();
    if (!action || (action === ClipAction.Paste ? !this.canPaste() : !clip)) return;
    event.preventDefault();
    event.stopPropagation();
    this.runCommand({ action, clip });
  }

  protected runCommand({ action, clip }: ClipCommand): void {
    if (this.disabled() || this.active()?.['trigger'] === EffectTrigger.Assignment) return;
    const index = this.workspace.activeCue();
    if (action === ClipAction.Paste) {
      const entry = this.clipboard();
      if (entry && this.canPaste()) this.insertCopy(entry, clip?.slot);
      return;
    }
    if (!clip) return;
    switch (action) {
      case ClipAction.Edit:
        this.editClip(index, clip.path);
        break;
      case ClipAction.Copy:
        this.clipboard.set(structuredClone(clip.node));
        this.notifications.success(this.i18n.translate('consumables.timeline.tools.copied'));
        break;
      case ClipAction.Duplicate:
        this.insertCopy(clip.node, clip.slot);
        break;
      case ClipAction.Earlier:
      case ClipAction.Later: {
        const edit = reorderTrackClip(this.view(), clip, action === ClipAction.Earlier ? -1 : 1);
        if (edit) this.commitLayout(edit);
        break;
      }
      case ClipAction.Up:
      case ClipAction.Down:
        this.moveClip({
          key: clip.key,
          start: clip.start,
          rail: clip.rail + (action === ClipAction.Up ? -1 : 1),
        });
        break;
      case ClipAction.Remove:
        this.removeClip(index, clip.path);
    }
  }

  private insertCopy(entry: ProgramObject, anchor?: TimelinePath): void {
    const root = timelineNode(this.active()?.['timeline']);
    const copy = structuredClone(entry);
    const edit = anchor
      ? insertTimelineStep(root, anchor, copy, TimelineKind.Sequence)
      : appendTimelineStep(root, copy);
    if (edit) this.commitLayout(edit);
  }

  protected moveClip(position: ClipPosition): void {
    const edit = moveTimelineClip(this.view(), position);
    if (edit) this.commitLayout(edit);
  }

  private commitLayout(edit: TimelineEdit, focus = true): boolean {
    const index = this.workspace.activeCue();
    const cue = this.active();
    if (this.disabled() || !cue || cue['trigger'] === EffectTrigger.Assignment) return false;
    const before = timelineNode(cue['timeline']);
    const after = edit.timeline;
    const cues = this.program().cues.map((item, i) =>
      i === index ? { ...cue, timeline: after } : item,
    );
    const issue = programIssue({ ...this.program(), cues }, this.definition());
    if (issue === TimelineLimitIssue.Budget || issue === TimelineLimitIssue.Overflow) {
      this.notifications.error(this.i18n.translate('consumables.editor.validation.' + issue));
      return false;
    }
    this.lastChange.set({ index, path: this.selectedClip()?.path ?? [], before, after });
    this.setCues(cues);
    if (focus) {
      this.selectBlock(index, edit.path);
      this.workspace.focusClip(index, timelinePathKey(edit.path));
    }
    return true;
  }

  protected changeClipDuration(index: number, change: ClipDurationChange): void {
    const root = timelineNode(this.program().cues.at(index)?.['timeline']);
    if (this.disabled() || !timelineEntryAt(root, change.path)) return;
    const timeline = editTimeline(root, change.path, (node) => {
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
    this.commitLayout({ timeline, path: change.path }, false);
  }

  protected removeClip(index: number, path: TimelinePath): void {
    if (this.disabled()) return;
    const before = timelineNode(this.program().cues.at(index)?.['timeline']);
    const clip = this.view().clips.find((item) => item.key === timelinePathKey(path));
    const after = removeTimelineStep(before, clip?.slot ?? path);
    if (before === after) return;
    this.workspace.clear();
    this.closePanel(false);
    this.lastChange.set({ index, path, before, after });
    this.updateCue(index, (cue) => ({ ...cue, timeline: after }));
    this.workspace.focusRemovalUndo();
  }

  protected undoEdit(): void {
    const removal = this.undoableEdit();
    if (this.disabled() || !removal) return;
    this.lastChange.set(null);
    this.updateCue(removal.index, (cue) => ({ ...cue, timeline: removal.before }));
    const restored = timelineEntryAt(removal.before, removal.path);
    if (restored && !this.group(restored)) {
      this.selectBlock(removal.index, removal.path);
      this.workspace.focusClip(removal.index, timelinePathKey(removal.path));
    } else {
      this.workspace.clear();
      this.closePanel(false);
      this.workspace.focusNavigation(removal.index);
    }
  }

  protected stepLabel(node: ProgramObject, t: (key: string) => string): string {
    const kind = this.kind(node);
    return translatedOperation(kind, t, protectedGroup(node));
  }
  protected timelineActions(trigger: string, t: (key: string) => string): Array<EffectPickerItem> {
    const options = this.options(trigger, t);
    const presets: Array<EffectPickerItem> = [];
    if (!this.view().clips.length && this.nextShield())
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
      if (trigger !== EffectTrigger.Assignment) this.workspace.focusTrigger();
    }
  }
  private applyTrigger(index: number, cue: ProgramObject, trigger: string): void {
    this.pendingTrigger.set(null);
    this.workspace.clear();
    this.updateCue(index, () =>
      changeTimelineTrigger(this.definition(), cue, trigger, this.program().category),
    );
    if (trigger === EffectTrigger.Assignment) this.openPanel(EditorPanel.Structure);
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
    const current = timelineEntryAt(timelineNode(this.active()?.['timeline']), path);
    if (
      !current ||
      (this.group(current) &&
        timelineChildren(current).length &&
        !TimelineGroups.some((group) => group === kind))
    )
      return;
    if (trigger === EffectTrigger.Assignment) this.workspace.clear();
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
