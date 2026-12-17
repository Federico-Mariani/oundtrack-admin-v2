import type { EffectDefinition } from '../models/effect-definition.model';
import {
  EffectCategory,
  EffectTrigger,
  isProgramObject,
  SUPPORTED_EFFECT_SCHEMA,
  type EffectProgram,
  type ProgramValue,
} from '../models/effect-program.model';
import { satisfiesSchema } from './effect-program-schema.policy';

export const TimelineLimitIssue = {
  Budget: 'programBudget',
  Overflow: 'timelineOverflow',
} as const;

const MAX_ENTRIES = 508;
const MAX_DEPTH = 32;
const MAX_FIELDS = 32768;
const MAX_FIELD_DEPTH = 72;
const MAX_TIME = 9_007_199_254_740;

function withinParserBudget(program: EffectProgram): boolean {
  const stack: Array<{ value: ProgramValue; depth: number }> = [{ value: program, depth: 0 }];
  let fields = 0;
  while (stack.length) {
    const next = stack.pop();
    if (!next) break;
    const { value, depth } = next;
    if (++fields > MAX_FIELDS || depth > MAX_FIELD_DEPTH) return false;
    if (value !== null && typeof value === 'object') {
      for (const child of Object.values<ProgramValue>(value))
        stack.push({ value: child, depth: depth + 1 });
    }
  }
  return true;
}

export function programIssue(program: EffectProgram, definition: EffectDefinition): string | null {
  if (definition.schemaVersion !== SUPPORTED_EFFECT_SCHEMA) return 'unsupportedProgram';
  if (!withinParserBudget(program)) return TimelineLimitIssue.Budget;
  let elements =
    1 + program.cues.filter((cue) => cue['trigger'] !== EffectTrigger.Assignment).length;
  let operations = 0;
  let exceeded = elements > MAX_ENTRIES;
  const timeline = { overflow: false };
  function visit(value: ProgramValue | undefined, depth: number): number {
    if (++elements > MAX_ENTRIES || depth > MAX_DEPTH) exceeded = true;
    if (exceeded || !isProgramObject(value)) return 0;
    if (typeof value['op'] === 'string') operations++;
    const children = value['sequence'] ?? value['parallel'];
    if (Array.isArray(children)) {
      const times = children.map((child: ProgramValue) => visit(child, depth + 1));
      const total = Array.isArray(value['sequence'])
        ? times.reduce((a, b) => a + b, 0)
        : Math.max(0, ...times);
      if (total > MAX_TIME) timeline.overflow = true;
      return total;
    }
    const duration = value['durationMs'] ?? value['waitMs'];
    return typeof duration === 'number' ? duration : 0;
  }
  for (const cue of program.cues) {
    if (cue['trigger'] === EffectTrigger.Assignment) {
      const timeline = cue['timeline'];
      if (isProgramObject(timeline)) {
        const op = timeline['op'];
        if (
          typeof op === 'string' &&
          op.startsWith('defense.') &&
          program.category !== EffectCategory.Defense
        )
          return 'defenseAssignment';
        if (typeof op === 'string') operations++;
      }
    } else {
      const when = cue['when'];
      if (
        cue['trigger'] === EffectTrigger.Round &&
        isProgramObject(when) &&
        Object.hasOwn(when, 'hintType')
      )
        return 'hintTrigger';
      visit(cue['timeline'], 1);
    }
  }
  if (exceeded) return TimelineLimitIssue.Budget;
  if (timeline.overflow) return TimelineLimitIssue.Overflow;
  if (!operations) return 'emptyProgram';
  return satisfiesSchema(definition.schema, definition.schema, program) ? null : 'invalidProgram';
}
