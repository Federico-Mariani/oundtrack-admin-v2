export const UsersRequestOperation = {
  List: 'Find Players',
  Profile: 'Read Profile',
  Game: 'Read Gameplay',
  Economy: 'Read Economy',
  Transactions: 'Read Transactions',
  Orders: 'Read Orders',
  Grant: 'Grant Username Change',
} as const;
export type UsersRequestOperation =
  (typeof UsersRequestOperation)[keyof typeof UsersRequestOperation];
