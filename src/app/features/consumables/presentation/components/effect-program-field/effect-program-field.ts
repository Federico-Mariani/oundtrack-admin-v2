import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { HlmInput } from '@spartan-ng/helm/input';
import { Select } from '@shared/ui/select/select';
import type { SelectItem } from '@shared/interfaces/select-item';
import type { ProgramSchema } from '../../../domain/models/effect-definition.model';
import type { ProgramValue } from '../../../domain/models/effect-program.model';
import { satisfiesSchema } from '../../../domain/policies/effect-program-schema.policy';
import { HlmSlider } from '@spartan-ng/helm/slider';
import {
  displayEffectNumber,
  effectUnit,
  EffectUnit,
  parseEffectNumber,
} from '../../forms/effect-number.form';

@Component({
  selector: 'app-effect-program-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmInput, HlmSlider, Select, TranslocoDirective],
  templateUrl: './effect-program-field.html',
  host: {
    class: 'block min-w-0',
    '[class]':
      "inlineHint() ? 'sm:grid sm:grid-cols-2 sm:content-start sm:gap-x-(--layout-panel)' : ''",
  },
})
export class EffectProgramField {
  private static nextId = 0;
  protected readonly id = 'effect-program-field-' + String(EffectProgramField.nextId++);
  readonly root = input.required<ProgramSchema>();
  readonly schema = input.required<ProgramSchema>();
  readonly fieldKey = input('');
  readonly inlineHint = input(false);
  readonly hint = input('');
  readonly label = input.required<string>();
  readonly value = input<ProgramValue>();
  readonly optional = input(false);
  readonly disabled = input(false);
  readonly submitted = input(false);
  readonly valueChange = output<ProgramValue | undefined>();
  protected readonly unit = computed(() => effectUnit(this.fieldKey(), this.schema()));
  protected readonly editing = signal<string | null>(null);
  protected readonly scale = computed(() => {
    const { minimum, maximum } = this.schema();
    if (
      this.unit() !== EffectUnit.Percent ||
      minimum === undefined ||
      maximum === undefined ||
      minimum >= maximum
    )
      return null;
    const min = displayEffectNumber(minimum, this.unit());
    const max = displayEffectNumber(maximum, this.unit());
    const current = this.value();
    const percent =
      typeof current === 'number' && Number.isFinite(current)
        ? displayEffectNumber(current, this.unit())
        : min;
    return {
      min,
      max,
      step: Number.isInteger(min) && Number.isInteger(max) ? 1 : 0.1,
      value: [Math.min(max, Math.max(min, percent))],
    };
  });
  protected readonly invalid = computed(() => {
    const current = this.value();
    return (
      (this.submitted() || current !== undefined) &&
      (current === undefined
        ? !this.optional()
        : !satisfiesSchema(this.root(), this.schema(), current))
    );
  });
  protected readonly fieldValue = computed(() => {
    const current = this.value();
    if (Array.isArray(current)) return current.join(', ');
    const raw = this.editing();
    if (raw !== null && this.numeric() && parseEffectNumber(raw, this.unit()) === current)
      return raw;
    if (typeof current === 'number')
      return Number.isFinite(current) ? String(displayEffectNumber(current, this.unit())) : '';
    if (typeof current === 'boolean' || typeof current === 'string') return String(current);
    return '';
  });
  protected readonly numeric = computed(
    () => this.schema().type === 'number' || this.schema().type === 'integer',
  );
  protected readonly range = computed(() => {
    const { minimum, maximum } = this.schema();
    if (
      !this.numeric() ||
      minimum === undefined ||
      maximum === undefined ||
      Math.max(Math.abs(minimum), Math.abs(maximum)) > 1_000_000
    )
      return null;
    return {
      min: displayEffectNumber(minimum, this.unit()),
      max: displayEffectNumber(maximum, this.unit()),
    };
  });
  protected slide(values: Array<number>): void {
    const first = values.at(0);
    if (first === undefined || this.disabled()) return;
    this.editing.set(null);
    this.valueChange.emit(parseEffectNumber(String(Number(first.toFixed(5))), this.unit()));
  }
  protected select(value: string): void {
    this.valueChange.emit(
      value === '' ? undefined : this.schema().type === 'boolean' ? value === 'true' : value,
    );
  }
  protected update(event: Event): void {
    if (this.disabled() || !(event.target instanceof HTMLInputElement)) return;
    const value = event.target.value;
    if (!value.trim() && this.optional()) this.valueChange.emit(undefined);
    else if (this.schema().type === 'array') {
      const entries = value.split(',').map((entry) => entry.trim());
      this.valueChange.emit(
        entries.every((entry) => /^-?\d+$/.test(entry)) ? entries.map(Number) : value,
      );
    } else if (this.numeric()) {
      this.editing.set(value);
      this.valueChange.emit(parseEffectNumber(value, this.unit()));
    } else this.valueChange.emit(value);
  }
  protected options(t: (key: string) => string): Array<SelectItem> {
    const schema = this.schema();
    return [
      ...(this.optional() ? [{ value: '', label: t('notSet') }] : []),
      ...(schema.type === 'boolean'
        ? [
            { value: 'true', label: t('yes') },
            { value: 'false', label: t('no') },
          ]
        : (schema.enum ?? []).map((value) => {
            const path = 'values.' + value;
            const label = t(path);
            return { value, label: label === path || label.endsWith('.' + path) ? value : label };
          })),
    ];
  }
}
