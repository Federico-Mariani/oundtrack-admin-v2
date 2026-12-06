export const ActivityPeriod = { Week: 7, Month: 30, Quarter: 90 } as const;
export type ActivityPeriod = (typeof ActivityPeriod)[keyof typeof ActivityPeriod];
