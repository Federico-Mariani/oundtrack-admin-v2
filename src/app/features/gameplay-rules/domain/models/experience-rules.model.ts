export const XP_FIELDS = [
  'completion',
  'accuracy',
  'speed',
  'autonomy',
  'streakStep',
  'streakMax',
  'win',
  'draw',
] as const;
export const HINT_WEIGHT_FIELDS = ['year', 'actor', 'quote', 'plot', 'frame'] as const;

export type ExperienceRules = Readonly<Record<(typeof XP_FIELDS)[number], number>> & {
  readonly hintWeights: Readonly<Record<(typeof HINT_WEIGHT_FIELDS)[number], number>>;
};
