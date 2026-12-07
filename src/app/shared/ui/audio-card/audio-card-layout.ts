import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-audio-card-layout',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class:
      'grid min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] grid-rows-[2.5rem_2.5rem] items-center gap-x-(--layout-detail)',
  },
  template: `
    <div class="row-span-2 aspect-square h-full">
      <ng-content select="[playControl]" />
    </div>
    <div class="min-w-0">
      <ng-content select="[trackTitle]" />
    </div>
    <ng-content select="[compactToggle]" />
    <div class="col-span-2 col-start-2 row-start-2 min-w-0">
      <ng-content select="[timeline]" />
    </div>
    <ng-content select="[trackActions]" />
  `,
})
export class AudioCardLayout {}
