import type {
  EffectDefinition,
  ProgramOperationVariant,
  ProgramSchema,
} from '../models/effect-definition.model';
import { isProgramObject, type ProgramValue } from '../models/effect-program.model';

export function schemaAt(root: ProgramSchema, pointer: string): ProgramSchema | undefined {
  if (!pointer.startsWith('#/')) return undefined;
  let value: unknown = root;
  for (const token of pointer.slice(2).split('/')) {
    if (typeof value !== 'object' || value === null || !Object.hasOwn(value, token))
      return undefined;
    value = (value as Record<string, unknown>)[token];
  }
  return typeof value === 'object' && value !== null && !Array.isArray(value) ? value : undefined;
}

export function resolveSchema(root: ProgramSchema, schema: ProgramSchema): ProgramSchema {
  const reference = schema.$ref && schemaAt(root, schema.$ref);
  return reference
    ? { ...reference, ...schema, properties: { ...reference.properties, ...schema.properties } }
    : schema;
}

export function programVariants(
  definition: EffectDefinition,
  trigger: string,
): Array<ProgramOperationVariant> {
  return definition.operations.flatMap(({ id, variants }) =>
    variants.flatMap(({ triggers, schemaPath }) => {
      const match = schemaAt(definition.schema, schemaPath);
      return triggers.includes(trigger) && match
        ? [{ id, schema: resolveSchema(definition.schema, match) }]
        : [];
    }),
  );
}

export function defaultProgramValue(root: ProgramSchema, schema: ProgramSchema): ProgramValue {
  const resolved = resolveSchema(root, schema);
  if (resolved.const !== undefined) return resolved.const;
  if (resolved.enum?.length) return resolved.enum[0];
  switch (resolved.type) {
    case 'object':
      return Object.fromEntries(
        (resolved.required ?? []).flatMap((key) => {
          const field = resolved.properties?.[key];
          return field ? [[key, defaultProgramValue(root, field)]] : [];
        }),
      );
    case 'array': {
      const item = resolved.items;
      return Array.from({ length: resolved.minItems ?? 0 }, () =>
        item ? defaultProgramValue(root, item) : null,
      );
    }
    case 'integer':
    case 'number':
      return Math.max(resolved.minimum ?? -Infinity, Math.min(0, resolved.maximum ?? Infinity));
    case 'boolean':
      return false;
    case 'string':
      return '';
    case undefined:
      return null;
  }
}

export function equalProgramValue(a: ProgramValue, b: ProgramValue): boolean {
  if (a === b) return true;
  if (Array.isArray(a) && Array.isArray(b))
    return (
      a.length === b.length &&
      a.every((value: ProgramValue, i) => equalProgramValue(value, b[i] as ProgramValue))
    );
  if (isProgramObject(a) && isProgramObject(b))
    return (
      Object.keys(a).length === Object.keys(b).length &&
      Object.entries(a).every(
        ([key, value]) => Object.hasOwn(b, key) && equalProgramValue(value, b[key]),
      )
    );
  return false;
}

/** Validates the JSON Schema subset used by the protocol-2 discovery document. */
export function satisfiesSchema(
  root: ProgramSchema,
  schema: ProgramSchema,
  value: ProgramValue,
  depth = 0,
): boolean {
  if (depth > 110 || (schema.$ref && !schemaAt(root, schema.$ref))) return false;
  const s = resolveSchema(root, schema);
  if (s.const !== undefined && !equalProgramValue(s.const, value)) return false;
  if (s.enum && !s.enum.some((entry) => entry === value)) return false;
  if (s.oneOf) {
    const nodeKind = isProgramObject(value) ? value['op'] : null;
    const variants =
      typeof nodeKind === 'string'
        ? s.oneOf.filter((child) => child.properties?.['op']?.const === nodeKind)
        : s.oneOf;
    return variants.filter((child) => satisfiesSchema(root, child, value, depth + 1)).length === 1;
  }
  switch (s.type) {
    case 'object':
      return (
        isProgramObject(value) &&
        (s.required ?? []).every((key) => Object.hasOwn(value, key)) &&
        Object.entries(value).every(([key, entry]) => {
          const child = s.properties?.[key];
          return child
            ? satisfiesSchema(root, child, entry, depth + 1)
            : s.additionalProperties !== false;
        })
      );
    case 'array': {
      const item = s.items;
      return (
        Array.isArray(value) &&
        value.length >= (s.minItems ?? 0) &&
        value.length <= (s.maxItems ?? Infinity) &&
        (!s.uniqueItems || new Set(value).size === value.length) &&
        (!item ||
          value.every((entry: ProgramValue) => satisfiesSchema(root, item, entry, depth + 1)))
      );
    }
    case 'integer':
    case 'number':
      return (
        typeof value === 'number' &&
        Number.isFinite(value) &&
        (s.type !== 'integer' || Number.isSafeInteger(value)) &&
        value >= (s.minimum ?? -Infinity) &&
        value <= (s.maximum ?? Infinity)
      );
    case 'string':
      return typeof value === 'string' && (!s.pattern || new RegExp(s.pattern).test(value));
    case 'boolean':
      return typeof value === 'boolean';
    case undefined:
      return true;
  }
}
