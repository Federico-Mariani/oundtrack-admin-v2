export const UsersRequestOperation = {
  List: 'Find Players',
  Profile: 'Read Profile',
  Game: 'Read Gameplay',
  RecentMatches: 'Read Recent Matches',
  Economy: 'Read Wallet',
  Inventory: 'Read Inventory',
  Transactions: 'Read Transactions',
  Orders: 'Read Orders',
  Grant: 'Grant Username Change',
} as const;
export type UsersRequestOperation =
  (typeof UsersRequestOperation)[keyof typeof UsersRequestOperation];
