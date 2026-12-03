import { createReducer } from '@ngrx/store';
import { initialState } from './consumables.state';
import { catalogTransitions } from './reducers/catalog.reducer';
import { catalogChangeTransitions } from './reducers/catalog-change.reducer';
import { iconTransitions } from './reducers/icon.reducer';
import { economyTransitions } from './reducers/economy.reducer';
export const consumablesReducer = createReducer(
  initialState,
  ...catalogTransitions,
  ...catalogChangeTransitions,
  ...iconTransitions,
  ...economyTransitions,
);
