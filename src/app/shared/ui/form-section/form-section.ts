import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { HlmFieldSet, HlmFieldLegend, HlmFieldDescription } from '@spartan-ng/helm/field';
@Component({
  selector: 'app-form-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmFieldSet, HlmFieldLegend, HlmFieldDescription],
  host: {
    class: 'block min-w-0 motion-safe:animate-arrive',
    '[class]':
      "paired() ? 'lg:row-span-4 lg:grid lg:grid-rows-subgrid lg:gap-y-(--layout-detail)' : ''",
  },
  template: `
    <fieldset
      hlmFieldSet
      class="min-w-0 gap-4"
      [class]="paired() ? 'lg:contents' : ''"
      [attr.aria-describedby]="description() ? id : null"
    >
      <legend hlmFieldLegend class="mb-1 text-base font-medium tracking-tight">
        {{ title() }}
      </legend>
      @if (description()) {
        <p
          hlmFieldDescription
          [id]="id"
          class="text-sm leading-relaxed"
          [class]="paired() ? 'lg:-mt-(--layout-detail)!' : ''"
        >
          {{ description() }}
        </p>
      }
      <ng-content />
    </fieldset>
  `,
})
export class FormSection {
  private static nextId = 0;
  protected readonly id = `form-section-${String(FormSection.nextId++)}`;
  readonly paired = input(false);
  readonly title = input.required<string>();
  readonly description = input('');
}
