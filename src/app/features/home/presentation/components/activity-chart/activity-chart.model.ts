import { completedMatches, type ActivityDay } from '../../../domain/models/activity-day.model';
import { ActivityChartMetric } from './activity-chart-metric';

const CHART_HEIGHT = 100;
export const CHART_WIDTH = 600;

type ActivityColumn = ActivityDay & {
  readonly x: number;
  readonly barWidth: number;
  readonly rankedHeight: number;
  readonly friendlyHeight: number;
  readonly soloHeight: number;
};

interface ActivityChartGeometry {
  readonly columns: ReadonlyArray<ActivityColumn>;
  readonly ticks: ReadonlyArray<number>;
  readonly line: string;
  readonly area: string;
  readonly hasActivity: boolean;
}

export function activityChart(
  days: ReadonlyArray<ActivityDay>,
  metric: ActivityChartMetric,
): ActivityChartGeometry {
  const registrations = metric === ActivityChartMetric.Registrations;
  const values = days.map((day) => (registrations ? day.registrations : completedMatches(day)));
  const step = Math.max(1, Math.ceil(Math.max(0, ...values) / 4));
  const ceiling = step * 4;
  const slot = CHART_WIDTH / Math.max(1, days.length);
  const height = (value: number) => (value * CHART_HEIGHT) / ceiling;
  const columns = days.map((day, i) => ({
    ...day,
    x: (i + 0.5) * slot,
    barWidth: slot * 0.72,
    rankedHeight: height(day.rankedMatches),
    friendlyHeight: height(day.friendlyMatches),
    soloHeight: height(day.soloMatches),
  }));
  const points = columns.map((column) =>
    [column.x, CHART_HEIGHT - height(column.registrations)].join(','),
  );
  const first = columns.at(0);
  const last = columns.at(-1);
  return {
    columns,
    ticks: [ceiling, step * 3, step * 2, step, 0],
    line: points.join(' '),
    area:
      first && last
        ? [[first.x, CHART_HEIGHT].join(','), ...points, [last.x, CHART_HEIGHT].join(',')].join(' ')
        : '',
    hasActivity: values.some((value) => value > 0),
  };
}
