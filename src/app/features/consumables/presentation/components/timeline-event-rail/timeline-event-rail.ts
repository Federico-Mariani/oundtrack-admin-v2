import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { HlmButton } from '@spartan-ng/helm/button';
import { TimelineEventOverflow } from '../effect-program-editor/timeline-event-overflow';

import { timelineIcons } from '../../view-models/timeline-icons.view-model';

export interface TimelineEventRailEntry {
  readonly label: string;
  readonly icon: keyof typeof timelineIcons;
}

@Component({
  selector: 'app-timeline-event-rail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButton, NgIcon, TimelineEventOverflow],
  providers: [provideIcons(timelineIcons)],
  templateUrl: './timeline-event-rail.html',
  host: { class: 'block min-w-0' },
})
export class TimelineEventRail {
  readonly events = input.required<ReadonlyArray<TimelineEventRailEntry>>();
  readonly selectedIndex = input.required<number>();
  readonly label = input.required<string>();
  readonly eventSelected = output<number>();
}
