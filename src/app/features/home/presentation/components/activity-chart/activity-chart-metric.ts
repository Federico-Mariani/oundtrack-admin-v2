export const ActivityChartMetric = {
  Registrations: 'registrations',
  Matches: 'matches',
} as const;
export type ActivityChartMetric = (typeof ActivityChartMetric)[keyof typeof ActivityChartMetric];
