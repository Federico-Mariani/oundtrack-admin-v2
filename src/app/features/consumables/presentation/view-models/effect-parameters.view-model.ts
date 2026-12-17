import type { ProgramSchema } from '../../domain/models/effect-definition.model';
import type { ProgramObject, ProgramValue } from '../../domain/models/effect-program.model';
import { resolveSchema } from '../../domain/policies/effect-program-schema.policy';
import { displayEffectNumber, effectUnit, EffectUnit } from '../forms/effect-number.form';
import { timelineNode, TimelineKind } from '../forms/effect-timeline.form';

export interface EffectParameter {
  readonly key: string;
  readonly schema: ProgramSchema;
  readonly inParams: boolean;
  readonly value: ProgramValue;
  readonly label: string;
  readonly hint: string;
}

export function parameterSummary(
  fields: ReadonlyArray<EffectParameter>,
  format: (number: number) => string,
  t: (key: string) => string,
): string {
  return fields
    .filter((field) => field.inParams)
    .map(({ key, label, schema, value }) => {
      if (typeof value === 'number' && Number.isFinite(value)) {
        const unit = effectUnit(key, schema);
        const display = format(displayEffectNumber(value, unit));
        return t(label) + ': ' + display + (unit === EffectUnit.Percent ? ' ' + unit : '');
      }
      if (typeof value === 'string' && schema.enum?.includes(value))
        return t(label) + ': ' + t('values.' + value);
      if (Array.isArray(value))
        return t(label) + ': ' + value.slice(0, 5).join(', ') + (value.length > 5 ? '…' : '');
      return t(label) + ': —';
    })
    .join(' · ');
}

export function effectParameters(
  root: ProgramSchema,
  schema: ProgramSchema | undefined,
  entry: ProgramObject,
): ReadonlyArray<EffectParameter> {
  const operation = entry['op'];
  const id = typeof operation === 'string' ? operation.replace('.', '_') : '';
  const params = timelineNode(entry['params']);
  const field = (key: string, fieldSchema: ProgramSchema, inParams: boolean): EffectParameter => {
    const amount = key === 'value' && !!id;
    return {
      key,
      schema: resolveSchema(root, fieldSchema),
      inParams,
      value: inParams ? params[key] : entry[key],
      label: amount ? 'operationValues.' + id : 'fields.' + key,
      hint: key === 'hintType' ? 'guide.effectHintType' : 'tips.' + (amount ? id : key),
    };
  };
  if (Object.hasOwn(entry, TimelineKind.Wait))
    return [field(TimelineKind.Wait, root.$defs?.['time'] ?? {}, false)];
  return Object.entries(schema?.properties ?? {}).flatMap(([key, property]) => {
    if (key === 'params')
      return Object.entries(resolveSchema(root, property).properties ?? {}).map(([name, param]) =>
        field(name, param, true),
      );
    return resolveSchema(root, property).const === undefined ? [field(key, property, false)] : [];
  });
}
