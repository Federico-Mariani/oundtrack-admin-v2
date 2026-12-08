import { assessGameMode, createGameModeDraft, rebaseGameModeDraft } from './game-mode-draft.form';

const initial = {
  totalRounds: 10,
  totalHintsForRound: 2,
  totalSecondsForRespond: 45,
  maxPoints: 1000,
  percentageOfSimilarity: 80,
};

describe('Game mode draft', () => {
  it('accepts inclusive boundary values, including zero hints', () => {
    const min = {
      totalRounds: 1,
      totalHintsForRound: 0,
      totalSecondsForRespond: 1,
      maxPoints: 1,
      percentageOfSimilarity: 1,
    };
    expect(assessGameMode(createGameModeDraft(min))).toEqual({ settings: min, invalid: [] });
    expect(
      assessGameMode(
        createGameModeDraft({
          totalRounds: 50,
          totalHintsForRound: 5,
          totalSecondsForRespond: 300,
          maxPoints: 10_000,
          percentageOfSimilarity: 100,
        }),
      ).invalid,
    ).toEqual([]);
  });

  it('rejects blanks, fractions, negatives, exponents and out of range values', () => {
    const invalid = {
      totalRounds: '1.5',
      totalHintsForRound: '',
      totalSecondsForRespond: '3e2',
      maxPoints: '10001',
      percentageOfSimilarity: '-1',
    };
    expect(assessGameMode(invalid)).toEqual({ settings: null, invalid: Object.keys(invalid) });
  });

  it('retains the changed local value, takes unrelated remote changes, and names overlaps', () => {
    expect(
      rebaseGameModeDraft(
        createGameModeDraft(initial),
        createGameModeDraft({ ...initial, maxPoints: 1200, totalRounds: 7 }),
        createGameModeDraft({ ...initial, maxPoints: 1300, totalHintsForRound: 4, totalRounds: 7 }),
      ),
    ).toEqual({
      draft: createGameModeDraft({
        ...initial,
        maxPoints: 1200,
        totalHintsForRound: 4,
        totalRounds: 7,
      }),
      overlap: ['maxPoints'],
    });
  });
});
