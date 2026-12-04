import { usersRefundReducer } from './reducers/users-refund.reducer';
import { createReducer } from '@ngrx/store';
import { initialUsersState } from './users.state';
import { usersListReducer } from './reducers/users-list.reducer';
import { usersProfileReducer } from './reducers/users-profile.reducer';
import { usersGameReducer } from './reducers/users-game.reducer';
import { usersRecentMatchesReducer } from './reducers/users-recent-matches.reducer';
import { usersUsernameHistoryReducer } from './reducers/users-username-history.reducer';
import { usersSoloGamesReducer } from './reducers/users-solo-games.reducer';
import { usersInventoryReducer } from './reducers/users-inventory.reducer';
import { usersEconomyReducer } from './reducers/users-economy.reducer';
import { usersTransactionsReducer } from './reducers/users-transactions.reducer';
import { usersOrdersReducer } from './reducers/users-orders.reducer';
import { usersModerationReducer } from './reducers/users-moderation.reducer';
import { usersSetModerationReducer } from './reducers/users-set-moderation.reducer';
import { usersGrantReducer } from './reducers/users-grant.reducer';
export const usersReducer = createReducer(
  initialUsersState,
  ...usersListReducer,
  ...usersProfileReducer,
  ...usersGameReducer,
  ...usersRecentMatchesReducer,
  ...usersUsernameHistoryReducer,
  ...usersSoloGamesReducer,
  ...usersEconomyReducer,
  ...usersInventoryReducer,
  ...usersTransactionsReducer,
  ...usersOrdersReducer,
  ...usersModerationReducer,
  ...usersSetModerationReducer,
  ...usersRefundReducer,
  ...usersGrantReducer,
);
