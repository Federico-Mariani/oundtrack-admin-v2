import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Shimmer } from '@shared/ui/shimmer/shimmer';
@Component({
  selector: 'app-hints-list-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Shimmer],
  host: {
    class: '@container grid grid-cols-1 gap-(--layout-detail) animate-placeholder @2xl:grid-cols-2',
    'aria-hidden': 'true',
  },
  template: `@for (item of [1, 2]; track item) {
    <div
      class="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-(--layout-detail) rounded-2xl border bg-card p-(--layout-panel)"
    >
      <app-shimmer class="size-18 rounded-lg" />
      <div class="space-y-2">
        <app-shimmer class="h-5 w-1/2" />
        <app-shimmer class="h-4 w-2/3" />
      </div>
      <div class="col-span-2 flex justify-between border-t pt-(--layout-detail)">
        <app-shimmer class="h-8 w-28" />
        <app-shimmer class="size-8" />
      </div>
    </div>
  }`,
})
export class HintsListSkeleton {}
