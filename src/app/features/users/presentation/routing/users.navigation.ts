import { USERS_PATHS } from './users.paths';

export const USERS_NAVIGATION = {
  root: () => ['/', USERS_PATHS.root] as const,
  detail: (id: string) => ['/', USERS_PATHS.root, id] as const,
} as const;
