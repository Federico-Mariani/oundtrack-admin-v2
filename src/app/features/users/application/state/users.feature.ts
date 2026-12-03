import { createFeature } from '@ngrx/store';
import { USERS_STATE_DEFINITION } from './users-state-definition';
import { usersReducer } from './users.reducer';
export const usersSupportFeature = createFeature({
  name: USERS_STATE_DEFINITION.key,
  reducer: usersReducer,
});
