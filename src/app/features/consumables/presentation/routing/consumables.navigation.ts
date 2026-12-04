import { CONSUMABLES_PATHS } from './consumables.paths';
export const CONSUMABLES_NAVIGATION = {
  root: () => ['/', CONSUMABLES_PATHS.root] as const,
} as const;
