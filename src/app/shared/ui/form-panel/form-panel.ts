import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import {
  HlmCard,
  HlmCardContent,
  HlmCardDescription,
  HlmCardHeader,
  HlmCardTitle,
} from '@spartan-ng/helm/card';
@Component({
  selector: 'app-form-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmCard, HlmCardHeader, HlmCardTitle, HlmCardDescription, HlmCardContent],
  host: { class: 'block min-w-0' },
  template: `
    <section
      hlmCard
      class="h-full min-w-0 rounded-2xl motion-safe:animate-arrive"
      [attr.aria-labelledby]="id"
    >
      <div hlmCardHeader class="gap-1.5">
        <h2 hlmCardTitle class="text-lg font-medium tracking-tight" [id]="id">{{ title() }}</h2>
        <p hlmCardDescription class="leading-relaxed xl:min-h-[2lh]">{{ description() }}</p>
      </div>
      <div hlmCardContent class="mt-auto grid gap-6"><ng-content /></div>
    </section>
  `,
})
export class FormPanel {
  private static nextId = 0;
  protected readonly id = 'form-panel-' + String(FormPanel.nextId++);
  readonly title = input.required<string>();
  readonly description = input.required<string>();
}
