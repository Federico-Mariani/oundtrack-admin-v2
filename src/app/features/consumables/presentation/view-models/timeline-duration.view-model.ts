import type { ProgramSchema } from '../../domain/models/effect-definition.model';
import { resolveSchema } from '../../domain/policies/effect-program-schema.policy';

export interface TimelineDurationBounds {
  readonly minimum: number;
  readonly maximum: number;
}

export function timelineDurationBounds(
  root: ProgramSchema,
  field: ProgramSchema | undefined,
): TimelineDurationBounds | null {
  if (!field) return null;
  const { type, const: fixed, minimum, maximum } = resolveSchema(root, field);
  if (type !== 'integer' || fixed !== undefined || maximum === undefined) return null;
  return { minimum: minimum ?? 0, maximum };
}

export function fitTimelineDuration(value: number, bounds: TimelineDurationBounds): number {
  return Math.min(bounds.maximum, Math.max(bounds.minimum, Math.round(value)));
}
