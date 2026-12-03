import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { HlmButton } from '@spartan-ng/helm/button';
import { TimelineEventOverflow } from '../effect-program-editor/timeline-event-overflow';

@Component({
  selector: 'app-timeline-event-rail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButton, TimelineEventOverflow],
  templateUrl: './timeline-event-rail.html',
  host: { class: 'block min-w-0' },
})
export class TimelineEventRail {
  readonly events = input.required<ReadonlyArray<string>>();
  readonly selectedIndex = input.required<number>();
  readonly label = input.required<string>();
  readonly eventSelected = output<number>();
}
