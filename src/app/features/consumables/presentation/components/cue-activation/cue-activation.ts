import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideCheck,
  lucideChevronDown,
  lucideLightbulb,
  lucidePlay,
  lucideSwords,
} from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { Button } from '@shared/ui/button/button';
import type { ProgramSchema } from '../../../domain/models/effect-definition.model';
import {
  EffectTrigger,
  type ProgramObject,
  type ProgramValue,
} from '../../../domain/models/effect-program.model';
import { resolveSchema } from '../../../domain/policies/effect-program-schema.policy';
import { timelineNode } from '../../forms/effect-timeline.form';
import { EffectProgramField } from '../effect-program-field/effect-program-field';

const choices = [
  { trigger: EffectTrigger.Round, key: 'round', icon: 'lucidePlay' },
  { trigger: EffectTrigger.Hint, key: 'hint', icon: 'lucideLightbulb' },
  { trigger: EffectTrigger.Assignment, key: 'assignment', icon: 'lucideSwords' },
] as const;

@Component({
  selector: 'app-cue-activation',
  imports: [Button, EffectProgramField, HlmButton, NgIcon, TranslocoDirective],
  providers: [
    provideIcons({ lucideCheck, lucideChevronDown, lucideLightbulb, lucidePlay, lucideSwords }),
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './cue-activation.html',
  host: { class: 'block min-w-0' },
})
export class CueActivation {
  readonly root = input.required<ProgramSchema>();
  readonly cue = input.required<ProgramObject>();
  readonly pending = input<string | null>(null);
  readonly disabled = input(false);
  readonly submitted = input(false);
  readonly triggerChange = output<string>();
  readonly confirm = output();
  readonly cancelled = output();
  readonly fieldChange = output<{
    key: string;
    value: ProgramValue | undefined;
    condition: boolean;
  }>();
  protected readonly choices = choices;
  protected readonly triggers = EffectTrigger;
  protected readonly trigger = computed(() => this.cue()['trigger']);
  protected readonly when = computed(() => timelineNode(this.cue()['when']));
  protected readonly fields = computed<Readonly<Partial<Record<string, ProgramSchema>>>>(
    () => this.root().$defs?.['cue']?.properties ?? {},
  );
  protected readonly offset = computed(() =>
    resolveSchema(this.root(), this.fields()['atMs'] ?? {}),
  );
  protected readonly advanced = signal<boolean | null>(null);
  protected readonly conditions = computed(() =>
    Object.entries(this.fields()['when']?.properties ?? {})
      .filter(([key]) => {
        if (key === 'hintType') return this.trigger() === EffectTrigger.Hint;
        if (key === 'hasHints' && this.trigger() === EffectTrigger.Hint)
          return Object.hasOwn(this.when(), key);
        return true;
      })
      .map(([key, schema]) => ({ key, schema: resolveSchema(this.root(), schema) })),
  );
  protected readonly filters = computed(() => Object.keys(this.when()).length);
  protected readonly expanded = computed(
    () => this.advanced() ?? (this.filters() > 0 || Object.hasOwn(this.cue(), 'atMs')),
  );
}
