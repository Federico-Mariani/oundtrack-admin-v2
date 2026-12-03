import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ConsumableArtwork } from '../consumable-artwork/consumable-artwork';

@Component({
  selector: 'app-consumable-name-cell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ConsumableArtwork],
  template: `
    <div class="flex min-w-0 items-center gap-3">
      <app-consumable-artwork [src]="iconUrl()" />
      <span class="min-w-0 truncate font-medium" [title]="name()">{{ name() }}</span>
    </div>
  `,
})
export class ConsumableNameCell {
  readonly name = input.required<string>();
  readonly iconUrl = input<string | null>(null);
}
