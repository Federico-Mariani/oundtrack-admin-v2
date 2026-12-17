export const EffectFamily = {
  Audio: 'audio',
  Poster: 'poster',
  Hints: 'hints',
  Rules: 'rules',
  Defense: 'defense',
  Wait: 'wait',
  Other: 'other',
} as const;
export type EffectFamily = (typeof EffectFamily)[keyof typeof EffectFamily];

export const clipTones: Readonly<Record<EffectFamily, string>> = {
  audio:
    'bg-[color-mix(in_oklab,var(--chart-2)_22%,var(--background))] dark:bg-[color-mix(in_oklab,var(--chart-2)_38%,var(--background))]',
  poster:
    'bg-[color-mix(in_oklab,var(--chart-1)_22%,var(--background))] dark:bg-[color-mix(in_oklab,var(--chart-1)_38%,var(--background))]',
  hints:
    'bg-[color-mix(in_oklab,var(--chart-3)_22%,var(--background))] dark:bg-[color-mix(in_oklab,var(--chart-3)_38%,var(--background))]',
  rules:
    'bg-[color-mix(in_oklab,var(--chart-4)_22%,var(--background))] dark:bg-[color-mix(in_oklab,var(--chart-4)_38%,var(--background))]',
  defense:
    'bg-[color-mix(in_oklab,var(--chart-5)_22%,var(--background))] dark:bg-[color-mix(in_oklab,var(--chart-5)_38%,var(--background))]',
  wait: 'bg-accent',
  other: 'bg-muted',
};

export function family(operation: string): EffectFamily {
  switch (operation.split('.')[0]) {
    case 'audio':
      return EffectFamily.Audio;
    case 'poster':
      return EffectFamily.Poster;
    case 'hints':
      return EffectFamily.Hints;
    case 'timer':
    case 'choices':
      return EffectFamily.Rules;
    case 'defense':
      return EffectFamily.Defense;
    case '':
      return EffectFamily.Wait;
    default:
      return EffectFamily.Other;
  }
}
