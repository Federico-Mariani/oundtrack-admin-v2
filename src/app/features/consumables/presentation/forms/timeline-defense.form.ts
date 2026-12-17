import type { EffectDefinition } from '../../domain/models/effect-definition.model';
import {
  EffectCategory,
  EffectTrigger,
  type EffectProgram,
  type ProgramObject,
} from '../../domain/models/effect-program.model';
import { resolveSchema, satisfiesSchema } from '../../domain/policies/effect-program-schema.policy';
import {
  newTimelineNode,
  timelineChoices,
  timelineNode,
  TimelineKind,
} from './effect-timeline.form';

export const DefenseOperation = {
  Protect: 'defense.protect',
  ProtectHint: 'defense.protectHint',
  ClearAssignment: 'defense.clearAssignment',
  ShieldNext: 'defense.shieldNext',
} as const;

// Editor-only action, expanded into ordinary protocol operations before it can enter the draft.
export const ProtectAllGroups = 'defense.presetAllGroups';

export function timedGroupProtection(
  definition: EffectDefinition,
  trigger: string,
  category: string,
): ProgramObject | undefined {
  if (category !== EffectCategory.Defense || trigger === EffectTrigger.Assignment) return;
  const { schema: root } = definition;
  const variant = timelineChoices(definition, trigger, category).find(
    ({ id }) => id === DefenseOperation.Protect,
  );
  const params = variant?.schema.properties?.['params'];
  if (!variant || !params) return;
  const group = resolveSchema(root, params).properties?.['group'];
  const groups = group && resolveSchema(root, group).enum;
  if (!groups || groups.length < 2 || groups.some((value) => typeof value !== 'string')) return;
  const base = newTimelineNode(definition, trigger, DefenseOperation.Protect);
  const parallel = [...new Set(groups)].map((value) => ({
    ...base,
    params: { ...timelineNode(base['params']), group: value },
  }));
  if (!parallel.every((step) => satisfiesSchema(root, variant.schema, step))) return;
  return { [TimelineKind.Parallel]: parallel };
}

export function nextAttackShieldCues(
  definition: EffectDefinition,
  program: EffectProgram,
  index: number,
): { readonly cues: ReadonlyArray<ProgramObject>; readonly index: number } | undefined {
  if (program.category !== EffectCategory.Defense) return;
  const assignment = EffectTrigger.Assignment;
  const operation = DefenseOperation.ShieldNext;
  const current = program.cues.at(index);
  if (
    !current ||
    current['trigger'] === assignment ||
    !timelineChoices(definition, assignment, program.category).some(({ id }) => id === operation) ||
    program.cues.some(
      (cue) => cue['trigger'] === assignment && timelineNode(cue['timeline'])['op'] === operation,
    )
  )
    return;
  const shield = {
    trigger: assignment,
    timeline: newTimelineNode(definition, assignment, operation),
  };
  // Replace only the untouched placeholder; keep real timeline work and conditions intact.
  const timeline = timelineNode(current['timeline']);
  const sequence = timeline[TimelineKind.Sequence];
  const replace =
    current['trigger'] === EffectTrigger.Round &&
    Object.keys(current).length === 2 &&
    Object.keys(timeline).length === 1 &&
    Array.isArray(sequence) &&
    sequence.length === 0;
  if (replace) return { cues: program.cues.map((cue, i) => (i === index ? shield : cue)), index };
  return program.cues.length < 1024
    ? { cues: [...program.cues, shield], index: program.cues.length }
    : undefined;
}

export function protectedGroup(node: ProgramObject): string | undefined {
  const group = timelineNode(node['params'])['group'];
  return node['op'] === DefenseOperation.Protect && typeof group === 'string' ? group : undefined;
}
