import { SaveGameModeActions } from './actions/game-modes.actions';
import { gameModesReducer } from './game-modes.reducer';
import { initialGameModesState } from './game-modes.state';

describe('Shared game mode revision', () => {
  it('updates the chosen mode and advances other modes to the same revision', () => {
    const ranked = {
      id: 'ranked',
      title: 'Ranked',
      info: [],
      revision: 1,
      totalRounds: 10,
      totalHintsForRound: 2,
      totalSecondsForRespond: 45,
      maxPoints: 1000,
      percentageOfSimilarity: 80,
    };
    const solo = { ...ranked, id: 'solo', title: 'Solo', totalRounds: 5 };
    const saved = { ...ranked, totalRounds: 6, revision: 2 };
    const state = gameModesReducer(
      { ...initialGameModesState, snapshot: [ranked, solo] },
      SaveGameModeActions.succeeded({ result: saved }),
    );
    expect(state.snapshot).toEqual([saved, { ...solo, revision: 2 }]);
  });
});
