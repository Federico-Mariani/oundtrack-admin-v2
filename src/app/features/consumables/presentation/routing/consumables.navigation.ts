import { CONSUMABLES_PATHS } from './consumables.paths';
export const CONSUMABLES_NAVIGATION = {
  root: () => ['/', CONSUMABLES_PATHS.root] as const,
  operations: () => ['/', CONSUMABLES_PATHS.root, CONSUMABLES_PATHS.operations] as const,
} as const;
