export const HistoryTone = {
  Neutral: 'neutral',
  Success: 'success',
  Warning: 'warning',
  Danger: 'danger',
} as const;

export type HistoryTone = (typeof HistoryTone)[keyof typeof HistoryTone];
