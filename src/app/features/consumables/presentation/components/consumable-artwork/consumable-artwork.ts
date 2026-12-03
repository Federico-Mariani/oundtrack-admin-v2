import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucidePackage } from '@ng-icons/lucide';

@Component({
  selector: 'app-consumable-artwork',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIcon],
  providers: [provideIcons({ lucidePackage })],
  host: { class: 'block shrink-0', 'aria-hidden': 'true' },
  template: `
    <div
      class="grid place-items-center overflow-hidden rounded-md border bg-muted/40 text-muted-foreground"
      [class]="prominent() ? 'size-16 sm:size-20' : 'size-9'"
    >
      @if (visibleUrl(); as url) {
        <img
          class="size-full object-contain"
          [src]="url"
          alt=""
          [attr.loading]="prominent() ? 'eager' : 'lazy'"
          decoding="async"
          referrerpolicy="no-referrer"
          (error)="failedUrl.set(url)"
        />
      } @else {
        <ng-icon name="lucidePackage" [class]="prominent() ? 'text-2xl' : 'text-base'" />
      }
    </div>
  `,
})
export class ConsumableArtwork {
  readonly src = input<string | null>(null);
  readonly prominent = input(false);
  protected readonly failedUrl = signal<string | null>(null);
  protected readonly visibleUrl = computed(() => {
    const url = this.src();
    return url === this.failedUrl() ? null : url;
  });
}
