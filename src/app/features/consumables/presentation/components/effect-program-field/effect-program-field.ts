import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { HlmInput } from '@spartan-ng/helm/input';
import { Select } from '@shared/ui/select/select';
import type { SelectItem } from '@shared/interfaces/select-item';
import type { ProgramSchema } from '../../../domain/models/effect-definition.model';
import type { ProgramValue } from '../../../domain/models/effect-program.model';
import { satisfiesSchema } from '../../../domain/policies/effect-program-schema.policy';

@Component({
  selector: 'app-effect-program-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmInput, Select, TranslocoDirective],
  templateUrl: './effect-program-field.html',
  host: { class: 'block min-w-0' },
})
export class EffectProgramField {
  private static nextId = 0;
  protected readonly id = 'effect-program-field-' + String(EffectProgramField.nextId++);
  readonly root = input.required<ProgramSchema>();
  readonly schema = input.required<ProgramSchema>();
  readonly label = input.required<string>();
  readonly value = input<ProgramValue>();
  readonly optional = input(false);
  readonly disabled = input(false);
  readonly submitted = input(false);
  readonly valueChange = output<ProgramValue | undefined>();
  protected readonly invalid = computed(() => {
    const current = this.value();
    return (
      this.submitted() &&
      (current === undefined
        ? !this.optional()
        : !satisfiesSchema(this.root(), this.schema(), current))
    );
  });
  protected readonly fieldValue = computed(() => {
    const current = this.value();
    if (Array.isArray(current)) return current.join(', ');
    if (typeof current === 'number') return Number.isNaN(current) ? '' : String(current);
    if (typeof current === 'boolean' || typeof current === 'string') return String(current);
    return '';
  });
  protected readonly numeric = computed(
    () => this.schema().type === 'number' || this.schema().type === 'integer',
  );
  protected readonly readableRange = computed(() => {
    const { minimum, maximum } = this.schema();
    return Math.max(Math.abs(minimum ?? 0), Math.abs(maximum ?? 0)) <= 1_000_000;
  });
  protected select(value: string): void {
    this.valueChange.emit(
      value === '' ? undefined : this.schema().type === 'boolean' ? value === 'true' : value,
    );
  }
  protected update(event: Event): void {
    if (!(event.target instanceof HTMLInputElement)) return;
    const value = event.target.value;
    if (!value.trim() && this.optional()) this.valueChange.emit(undefined);
    else if (this.schema().type === 'array') {
      const entries = value.split(',').map((entry) => entry.trim());
      this.valueChange.emit(
        entries.every((entry) => /^-?\d+$/.test(entry)) ? entries.map(Number) : value,
      );
    } else if (this.numeric()) {
      this.valueChange.emit(
        /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(value) && Number.isFinite(Number(value))
          ? Number(value)
          : value,
      );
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
