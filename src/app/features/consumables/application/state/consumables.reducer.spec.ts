import { initialState } from './consumables.state';
import { consumablesReducer } from './consumables.reducer';
import { IconActions, iconProgressed } from './actions/icon.actions';
import { IconUploadPhase } from '../workflows/icon-upload.phase';
describe('Consumable editor state', () => {
  it('never reuses a previous icon checkpoint in a new editor', () => {
    const progress = consumablesReducer(
      initialState,
      iconProgressed({
        progress: { phase: IconUploadPhase.Confirming, percent: 100, confirmationId: 'intent' },
      }),
    );
    const closed = consumablesReducer(progress, IconActions.reset());
    expect(closed.progress).toBeNull();
  });
});
