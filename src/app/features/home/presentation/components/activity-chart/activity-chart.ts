import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { TranslocoDirective } from '@jsverse/transloco';
import { Reveal } from '@shared/ui/motion/reveal';
import { PanelHeading } from '@shared/ui/panel-heading/panel-heading';
import { completedMatches, type ActivityDay } from '../../../domain/models/activity-day.model';
import { ActivityChartMetric } from './activity-chart-metric';
import { activityChart, CHART_WIDTH } from './activity-chart.model';

@Component({
  selector: 'app-activity-chart',
  templateUrl: './activity-chart.html',
  imports: [DatePipe, DecimalPipe, PanelHeading, Reveal, TranslocoDirective],
  host: { class: 'row-span-4 grid min-w-0 grid-rows-subgrid' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActivityChart {
  readonly days = input.required<ReadonlyArray<ActivityDay>>();
  readonly metric = input.required<ActivityChartMetric>();
  readonly locale = input.required<string>();
  protected readonly completedMatches = completedMatches;
  protected readonly width = CHART_WIDTH;
  protected readonly isRegistrations = computed(
    () => this.metric() === ActivityChartMetric.Registrations,
  );
  protected readonly chart = computed(() => activityChart(this.days(), this.metric()));
  protected readonly periodLabels = computed(() => {
    const dates = this.days();
    return [...new Set([dates.at(0), dates.at(Math.floor(dates.length / 2)), dates.at(-1)])].filter(
      (day): day is ActivityDay => day !== undefined,
    );
  });
}
