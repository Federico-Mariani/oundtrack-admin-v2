import { createReducer } from '@ngrx/store';
import { initialUsersState } from './users.state';
import { usersListReducer } from './reducers/users-list.reducer';
import { usersProfileReducer } from './reducers/users-profile.reducer';
import { usersGameReducer } from './reducers/users-game.reducer';
import { usersEconomyReducer } from './reducers/users-economy.reducer';
import { usersTransactionsReducer } from './reducers/users-transactions.reducer';
import { usersOrdersReducer } from './reducers/users-orders.reducer';
import { usersGrantReducer } from './reducers/users-grant.reducer';
export const usersReducer = createReducer(
  initialUsersState,
  ...usersListReducer,
  ...usersProfileReducer,
  ...usersGameReducer,
  ...usersEconomyReducer,
  ...usersTransactionsReducer,
  ...usersOrdersReducer,
  ...usersGrantReducer,
);
