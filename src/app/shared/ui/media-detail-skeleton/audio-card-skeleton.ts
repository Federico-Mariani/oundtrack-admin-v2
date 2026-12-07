import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AudioCardLayout } from '../audio-card/audio-card-layout';
import { Shimmer } from '../shimmer/shimmer';

@Component({
  selector: 'app-audio-card-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AudioCardLayout, Shimmer],
  host: { class: '@container/player block animate-placeholder', 'aria-hidden': 'true' },
  template: `
    <div class="rounded-md border bg-card p-(--layout-detail)">
      <app-audio-card-layout>
        <app-shimmer playControl class="size-full" />
        <div trackTitle class="min-w-0 space-y-1.5">
          <app-shimmer class="h-4 w-3/4 max-w-44" />
          <app-shimmer class="h-3 w-1/2 max-w-32" />
        </div>
        <app-shimmer compactToggle class="size-8 @lg/player:hidden" />
        <div timeline class="flex items-center gap-2">
          <app-shimmer class="h-3 w-7" />
          <app-shimmer class="h-1.5 flex-1 rounded-xs" />
          <app-shimmer class="h-3 w-7" />
        </div>
        <div trackActions class="col-start-3 row-start-1 hidden gap-2 @lg/player:flex">
          @for (action of [0, 1, 2, 3, 4]; track action) {
            <app-shimmer class="size-8" />
          }
        </div>
      </app-audio-card-layout>
    </div>
  `,
})
export class AudioCardSkeleton {}
