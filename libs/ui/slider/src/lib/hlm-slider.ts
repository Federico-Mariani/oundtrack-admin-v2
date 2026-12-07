import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { BrnSlider, BrnSliderImports, injectBrnSlider } from '@spartan-ng/brain/slider';
import { classes } from '@spartan-ng/helm/utils';

@Component({
  selector: 'hlm-slider, brn-slider [hlm]',
  imports: [BrnSliderImports],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    {
      directive: BrnSlider,
      inputs: [
        'id',
        'value',
        'disabled',
        'min',
        'max',
        'step',
        'minStepsBetweenThumbs',
        'maxStepsBetweenThumbs',
        'preventStepOverThumb',
        'inverted',
        'orientation',
        'showTicks',
        'maxTicks',
        'tickLabelInterval',
        'formatTick',
        'draggableRange',
        'draggableRangeOnly',
        'aria-label',
        'aria-labelledby',
      ],
      outputs: ['valueChange'],
    },
  ],
  template: `
    <div
      class="relative flex w-full items-center group-data-vertical:w-auto group-data-vertical:flex-col"
    >
      <div
        brnSliderTrack
        class="relative grow cursor-pointer rounded-xs bg-foreground/40 before:absolute data-horizontal:h-1.5 data-horizontal:w-full data-horizontal:before:inset-x-0 data-horizontal:before:-inset-y-4 data-vertical:h-full data-vertical:w-1.5 data-vertical:before:inset-y-0 data-vertical:before:-inset-x-4"
      >
        <div
          class="absolute rounded-[inherit] bg-ember select-none data-draggable-range:cursor-move data-horizontal:h-full data-vertical:w-full"
          brnSliderRange
          [class]="positionTransition()"
        ></div>
      </div>

      @for (i of _slider.thumbIndexes(); track i) {
        <span
          class="absolute block size-3.5 shrink-0 cursor-grab select-none rounded-sm border border-primary bg-primary shadow-sm ring-2 ring-popover after:absolute data-horizontal:after:-inset-x-1.5 data-horizontal:after:-inset-y-3 data-vertical:after:-inset-x-3 data-vertical:after:-inset-y-1.5 hover:ring-4 hover:ring-ember/25 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring active:cursor-grabbing motion-safe:transition-shadow"
          brnSliderThumb
          [class]="positionTransition()"
          [attr.aria-valuetext]="valueText()"
          [attr.aria-disabled]="_slider.mutableDisabled()"
        ></span>
      }
    </div>

    @if (_slider.showTicks()) {
      <div
        class="px-2 group-data-vertical:px-0 group-data-vertical:py-2 text-muted-foreground mt-3 flex w-full items-start justify-between gap-1 text-xs font-medium group-data-horizontal:group-data-inverted:flex-row-reverse group-data-vertical:ms-3 group-data-vertical:mt-0 group-data-vertical:w-auto group-data-vertical:flex-col-reverse group-data-vertical:group-data-inverted:flex-col"
      >
        <div
          *brnSliderTick="let tick; let formattedTick = formattedTick"
          class="group flex w-0 flex-col items-center justify-center gap-2 group-data-vertical:h-0 group-data-vertical:w-auto group-data-vertical:flex-row"
        >
          <div
            class="bg-muted-foreground/70 h-1 w-px group-data-vertical:h-px group-data-vertical:w-1 group-data-horizontal:group-data-[skip]:h-0.5 group-data-vertical:group-data-[skip]:w-0.5"
          ></div>
          <div class="text-center group-data-[skip]:opacity-0">{{ formattedTick }}</div>
        </div>
      </div>
    }
  `,
})
export class HlmSlider {
  readonly smooth = input(false);
  protected readonly positionTransition = computed(() =>
    this.smooth()
      ? 'motion-safe:group-not-active:transition-[inset-inline,inset-block,box-shadow] motion-safe:group-not-active:duration-200 motion-safe:group-not-active:ease-linear'
      : '',
  );
  readonly valueText = input<string | null>(null);
  protected readonly _slider = injectBrnSlider();

  constructor() {
    classes(() => [
      'group flex w-full touch-none flex-col select-none data-vertical:h-full data-vertical:min-h-40 data-vertical:w-auto data-vertical:flex-row data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
    ]);
  }
}
