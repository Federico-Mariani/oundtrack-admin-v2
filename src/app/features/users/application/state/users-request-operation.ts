export const UsersRequestOperation = {
  List: 'Find Players',
  Profile: 'Read Profile',
  Game: 'Read Gameplay',
  RecentMatches: 'Read Match History',
  UsernameHistory: 'Read Username History',
  SoloGames: 'Read Solo Game History',
  Economy: 'Read Wallet',
  Inventory: 'Read Inventory',
  Transactions: 'Read Transactions',
  Orders: 'Read Orders',
  Moderation: 'Read Account Moderation',
  SetModeration: 'Set Account Moderation',
  Refund: 'Refund Coin Purchase',
  Grant: 'Grant Username Change',
} as const;
export type UsersRequestOperation =
  (typeof UsersRequestOperation)[keyof typeof UsersRequestOperation];
