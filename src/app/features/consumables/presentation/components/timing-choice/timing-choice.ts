import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { HlmButton } from '@spartan-ng/helm/button';
import { TranslocoDirective } from '@jsverse/transloco';
import { TimelineKind, TimelineGroups } from '../../forms/effect-timeline.form';

export type GroupTiming = (typeof TimelineGroups)[number];

@Component({
  selector: 'app-timing-choice',
  imports: [HlmButton, TranslocoDirective],
  templateUrl: './timing-choice.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
})
export class TimingChoice {
  readonly selected = input.required<GroupTiming | null>();
  readonly together = input.required<string>();
  readonly after = input.required<string>();
  readonly label = input.required<string>();
  readonly disabled = input(false);
  readonly chosen = output<GroupTiming>();
  protected readonly timings = TimelineGroups;
  protected readonly kinds = TimelineKind;
}
