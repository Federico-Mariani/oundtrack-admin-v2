export interface EffectDefinition {
  readonly effectType: string;
  readonly category: string;
  readonly schemaVersion: number;
  readonly protocolVersion: number;
  readonly minimumMs: number;
  readonly maximumMs: number;
  readonly defaultMs: number;
  readonly choiceOnly: boolean;
  readonly minimumChoices: number;
  readonly accessiblePresentation: string;
}
export const SUPPORTED_EFFECT_SCHEMA = 1;
