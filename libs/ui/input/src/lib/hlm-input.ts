import { computed, Directive, inject } from '@angular/core';
import { BrnFieldControl, BrnFieldControlDescribedBy } from '@spartan-ng/brain/field';
import { BrnInput } from '@spartan-ng/brain/input';
import { classes } from '@spartan-ng/helm/utils';

@Directive({
  selector: '[hlmInput]',
  hostDirectives: [
    { directive: BrnInput, inputs: ['id', 'forceInvalid'] },
    { directive: BrnFieldControlDescribedBy, inputs: ['aria-describedby'] },
  ],
  host: {
    'data-slot': 'input',
    '[attr.aria-invalid]': 'ariaInvalid() ? "true" : null',
  },
})
export class HlmInput {
  private readonly input = inject(BrnInput);
  private readonly control = inject(BrnFieldControl);
  protected readonly ariaInvalid = computed(
    () => this.input.forceInvalid() || this.control.invalid(),
  );

  constructor() {
    classes(
      () =>
        'border-input focus-visible:border-ring focus-visible:ring-ring/50 data-[matches-spartan-invalid=true]:ring-destructive/20 dark:data-[matches-spartan-invalid=true]:ring-destructive/40 data-[matches-spartan-invalid=true]:border-destructive dark:data-[matches-spartan-invalid=true]:border-destructive/50 h-9 rounded-md border bg-control px-2.5 py-1 text-base shadow-xs transition-[color,background-color,border-color,box-shadow] motion-reduce:transition-none file:h-7 file:text-sm file:font-medium focus-visible:ring-3 data-[matches-spartan-invalid=true]:ring-3 md:text-sm file:text-foreground placeholder:text-muted-foreground w-full min-w-0 outline-none file:inline-flex file:border-0 file:bg-transparent disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50',
    );
  }
}
