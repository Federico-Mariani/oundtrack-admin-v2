import type { EffectDefinition } from '../../domain/models/effect-definition.model';
import type { EffectProgram } from '../../domain/models/effect-program.model';
import { satisfiesSchema } from '../../domain/policies/effect-program-schema.policy';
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
