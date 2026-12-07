import { AudioCardSkeleton } from './audio-card-skeleton';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Shimmer } from '@shared/ui/shimmer/shimmer';

@Component({
  selector: 'app-media-detail-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Shimmer, AudioCardSkeleton],
  host: { class: 'block animate-placeholder', 'aria-hidden': 'true' },
  template: `
    <div class="space-y-(--layout-dialog) px-(--layout-dialog) pb-(--layout-dialog)">
      <div
        class="flex min-h-[30cqw] items-end gap-(--layout-detail) pt-[calc(var(--layout-dialog)-var(--layout-detail))] sm:gap-(--layout-dialog)"
      >
        <app-shimmer class="aspect-[2/3] w-24 shrink-0 rounded-xl sm:w-36" />
        <div class="min-w-0 flex-1 space-y-3">
          <app-shimmer class="h-8 w-full max-w-80 sm:h-10" /><app-shimmer
            class="h-4 w-3/4 max-w-48"
          />
        </div>
      </div>
      <div class="grid gap-(--layout-dialog) md:grid-cols-2">
        @for (group of [0, 1]; track group) {
          <div class="space-y-3">
            <app-shimmer class="h-3 w-24" />
            <div class="flex gap-2">
              <app-shimmer class="h-8 w-24 rounded-sm" /><app-shimmer class="h-8 w-20 rounded-sm" />
            </div>
          </div>
        }
      </div>
      <div>
        <div class="flex h-14 items-center justify-around rounded-xl bg-tile">
          <app-shimmer class="h-4 w-24" /><app-shimmer class="h-4 w-24" />
        </div>
        <div class="space-y-(--layout-panel) pt-(--layout-panel)">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <app-shimmer class="h-6 w-40" /><app-shimmer class="h-9 w-36" />
          </div>
          <app-audio-card-skeleton />
        </div>
      </div>
      <div class="space-y-4">
        <app-shimmer class="h-5 w-44" />
        <div class="grid gap-(--layout-gap) md:grid-cols-2">
          @for (group of [0, 1]; track group) {
            <div class="space-y-4 rounded-xl bg-tile p-(--layout-panel)">
              <app-shimmer class="h-4 w-32" />
              @for (field of group === 0 ? [0, 1, 2, 3] : [0, 1]; track field) {
                <div class="flex justify-between gap-3 pb-3">
                  <app-shimmer class="h-3 w-20" /><app-shimmer class="h-4 w-1/2" />
                </div>
              }
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export class MediaDetailSkeleton {}
