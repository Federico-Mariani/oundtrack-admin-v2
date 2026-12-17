import type { EffectDefinition } from '../../domain/models/effect-definition.model';
import {
  EffectTrigger,
  isProgramObject,
  type EffectProgram,
} from '../../domain/models/effect-program.model';
import { satisfiesSchema } from '../../domain/policies/effect-program-schema.policy';
import { timelineNode, type TimelinePath } from '../forms/effect-timeline.form';
import { effectTimelineView } from './effect-timeline.view-model';
import { programIssue } from '../../domain/policies/effect-program-validation.policy';

export function firstInvalidCue(program: EffectProgram, definition: EffectDefinition): number {
  return program.cues.findIndex((cue) => {
    const single = { ...program, cues: [cue] };
    const issue = programIssue(single, definition);
    // A wait-only cue is legal alongside another cue with an effect. A structurally invalid node is not.
    return issue === 'emptyProgram'
      ? !satisfiesSchema(definition.schema, definition.schema, single)
      : issue !== null;
  });
}

export function invalidClipPath(
  program: EffectProgram,
  definition: EffectDefinition,
  index: number,
): TimelinePath | undefined {
  const cue = program.cues.at(index);
  const schema = definition.schema.$defs?.['node'];
  if (!cue || !schema || cue['trigger'] === EffectTrigger.Assignment) return;
  const { clips } = effectTimelineView(timelineNode(cue['timeline']), 0);
  return clips.find((clip) => !satisfiesSchema(definition.schema, schema, clip.node))?.path;
}

export function invalidTimelinePanel(
  program: EffectProgram,
  definition: EffectDefinition,
  index: number,
): 'program' | 'trigger' | 'structure' | null {
  const schema = definition.schema;
  const properties = schema.properties;
  const category = properties?.['category'];
  const priority = properties?.['priority'];
  if (
    (category && !satisfiesSchema(schema, category, program.category)) ||
    (priority && !satisfiesSchema(schema, priority, program.priority))
  )
    return 'program';
  if (index < 0) return null;
  const cue = program.cues.at(index);
  if (!cue) return null;
  const fields = schema.$defs?.['cue']?.properties;
  const offset = fields?.['atMs'];
  const conditions = fields?.['when'];
  const when = cue['when'];
  if (
    (offset && Object.hasOwn(cue, 'atMs') && !satisfiesSchema(schema, offset, cue['atMs'])) ||
    (conditions && Object.hasOwn(cue, 'when') && !satisfiesSchema(schema, conditions, when)) ||
    (cue['trigger'] === EffectTrigger.Round &&
      isProgramObject(when) &&
      Object.hasOwn(when, 'hintType'))
  )
    return 'trigger';
  return 'structure';
}
