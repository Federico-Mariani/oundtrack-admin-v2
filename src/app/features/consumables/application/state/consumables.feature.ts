import { createFeature } from '@ngrx/store';
import { CONSUMABLES_STATE } from './consumables-state-definition';
import { consumablesReducer } from './consumables.reducer';
export const consumablesFeature = createFeature({
  name: CONSUMABLES_STATE.key,
  reducer: consumablesReducer,
});
