import { completedMatches } from '../../../domain/models/activity-day.model';
import { ActivityChartMetric } from './activity-chart-metric';
import { activityChart } from './activity-chart.model';

const quiet = {
  date: '2026-12-01',
  registrations: 0,
  rankedMatches: 0,
  friendlyMatches: 0,
  soloMatches: 0,
};
const busy = {
  date: '2026-12-02',
  registrations: 3,
  rankedMatches: 5,
  friendlyMatches: 2,
  soloMatches: 1,
};

describe('Overview chart geometry', () => {
  it('uses an integer scale even when all daily counts are zero', () => {
    const chart = activityChart([quiet], ActivityChartMetric.Matches);
    expect(chart.hasActivity).toBe(false);
    expect(chart.ticks).toEqual([4, 3, 2, 1, 0]);
    expect(chart.columns[0]?.rankedHeight).toBe(0);
  });

  it('adds the three match modes and scales stacked bars to their total', () => {
    const chart = activityChart([quiet, busy], ActivityChartMetric.Matches);
    const column = chart.columns[1];
    expect(completedMatches(busy)).toBe(8);
    expect(chart.ticks).toEqual([8, 6, 4, 2, 0]);
    expect(column).toMatchObject({ rankedHeight: 62.5, friendlyHeight: 25, soloHeight: 12.5 });
  });

  it('uses a separate scale and fills a registration line to its baseline', () => {
    const chart = activityChart([quiet, busy], ActivityChartMetric.Registrations);
    expect(chart.line).toBe('150,100 450,25');
    expect(chart.area).toBe('150,100 150,100 450,25 450,100');
  });
});
