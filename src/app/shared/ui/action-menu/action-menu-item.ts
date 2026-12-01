export interface ActionMenuItem<TValue extends string = string> {
  readonly value: TValue;
  readonly icon?: string;
  readonly label: string;
  readonly destructive?: boolean;
  readonly disabled?: boolean;
}
