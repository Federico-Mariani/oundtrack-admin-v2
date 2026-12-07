import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Shimmer } from '../shimmer/shimmer';

@Component({
  selector: 'app-audio-card-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Shimmer],
  host: { class: 'block', 'aria-hidden': 'true' },
  template: `
    <div
      class="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 rounded-2xl border bg-card p-(--layout-panel) sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-x-8 sm:gap-y-3"
    >
      <app-shimmer class="size-11 sm:row-span-2 sm:size-14" />
      <div class="col-start-2 flex justify-end gap-2 sm:col-start-3">
        @for (action of [0, 1, 2, 3]; track action) {
          <app-shimmer class="size-8" />
        }
      </div>
      <div class="col-span-2 min-w-0 space-y-2 sm:col-span-1 sm:col-start-2 sm:row-start-1">
        <app-shimmer class="h-5 w-3/4 max-w-44" />
        <app-shimmer class="h-4 w-1/2 max-w-32" />
      </div>
      <div class="col-span-2 flex h-8 items-center gap-2 sm:col-start-2">
        <app-shimmer class="h-3 w-8" />
        <app-shimmer class="h-1.5 flex-1 rounded-xs" />
        <app-shimmer class="h-3 w-8" />
      </div>
    </div>
  `,
})
export class AudioCardSkeleton {}
