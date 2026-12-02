import type { ProgramValue } from './effect-program.model';
export interface ProgramSchema {
  readonly $ref?: string;
  readonly $defs?: Readonly<Record<string, ProgramSchema>>;
  readonly oneOf?: ReadonlyArray<ProgramSchema>;
  readonly type?: 'object' | 'array' | 'integer' | 'number' | 'boolean' | 'string';
  readonly const?: ProgramValue;
  readonly enum?: ReadonlyArray<string>;
  readonly properties?: Readonly<Record<string, ProgramSchema>>;
  readonly required?: ReadonlyArray<string>;
  readonly items?: ProgramSchema;
  readonly minItems?: number;
  readonly maxItems?: number;
  readonly uniqueItems?: boolean;
  readonly minimum?: number;
  readonly maximum?: number;
  readonly pattern?: string;
  readonly additionalProperties?: boolean;
}
export interface EffectDefinition {
  readonly schemaVersion: number;
  readonly protocolVersion: number;
  readonly operations: ReadonlyArray<{
    readonly id: string;
    readonly variants: ReadonlyArray<{
      readonly triggers: ReadonlyArray<string>;
      readonly schemaPath: string;
    }>;
  }>;
  readonly schema: ProgramSchema;
}

export interface ProgramOperationVariant {
  readonly id: string;
  readonly schema: ProgramSchema;
}
