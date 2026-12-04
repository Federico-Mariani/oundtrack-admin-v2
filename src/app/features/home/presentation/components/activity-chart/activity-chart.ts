import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { TranslocoDirective } from '@jsverse/transloco';
import { PanelHeading } from '@shared/ui/panel-heading/panel-heading';
import type { ActivityDay } from '../../../domain/models/activity-day.model';
import { activityChart, CHART_WIDTH, completedMatches } from './activity-chart.model';

@Component({
  selector: 'app-activity-chart',
  templateUrl: './activity-chart.html',
  imports: [DatePipe, DecimalPipe, PanelHeading, TranslocoDirective],
  host: { class: 'block min-w-0' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActivityChart {
  readonly days = input.required<ReadonlyArray<ActivityDay>>();
  readonly metric = input.required<'registrations' | 'matches'>();
  readonly locale = input.required<string>();
  protected readonly completedMatches = completedMatches;
  protected readonly width = CHART_WIDTH;
  protected readonly isRegistrations = computed(() => this.metric() === 'registrations');
  protected readonly chart = computed(() => activityChart(this.days(), this.isRegistrations()));
  protected readonly periodLabels = computed(() => {
    const dates = this.days();
    return [...new Set([dates.at(0), dates.at(Math.floor(dates.length / 2)), dates.at(-1)])].filter(
      (day): day is ActivityDay => day !== undefined,
    );
  });
}
