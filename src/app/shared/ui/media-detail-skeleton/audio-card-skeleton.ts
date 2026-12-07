import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Shimmer } from '../shimmer/shimmer';

@Component({
  selector: 'app-audio-card-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Shimmer],
  host: { class: '@container/player block animate-placeholder', 'aria-hidden': 'true' },
  template: `
    <div
      class="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-(--layout-panel) gap-y-3 rounded-2xl border bg-card p-(--layout-panel) @lg/player:grid-cols-[auto_minmax(0,1fr)_auto] @lg/player:gap-y-1"
    >
      <app-shimmer class="size-11 rounded-lg @lg/player:row-span-2 @lg/player:size-14" />
      <div class="col-start-2 row-start-1 min-w-0 space-y-2">
        <app-shimmer class="h-5 w-3/4 max-w-44" />
        <app-shimmer class="h-4 w-1/2 max-w-32" />
      </div>
      <div class="col-span-2 row-start-2 flex h-10 items-center gap-2 @lg/player:col-start-2">
        <app-shimmer class="h-3 w-8" />
        <app-shimmer class="h-1.5 flex-1 rounded-xs" />
        <app-shimmer class="h-3 w-8" />
        <app-shimmer class="size-8" />
      </div>
      <div
        class="col-span-2 flex justify-between gap-2 @lg/player:col-span-1 @lg/player:col-start-3 @lg/player:row-start-1"
      >
        @for (action of [0, 1, 2, 3]; track action) {
          <app-shimmer class="size-8" />
        }
      </div>
    </div>
  `,
})
export class AudioCardSkeleton {}
