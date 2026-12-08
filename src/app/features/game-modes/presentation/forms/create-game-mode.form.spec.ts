import { assessCreateMode, createModeDraft } from './create-game-mode.form';

const draft = {
  ...createModeDraft(),
  name: '  Quick play  ',
  language: 'en-EN',
  totalRounds: '5',
  totalHintsForRound: '0',
  totalSecondsForRespond: '45',
  maxPoints: '1000',
};
describe('Create game mode draft', () => {
  it('trims localized text, omits empty description, and always sets similarity to null', () => {
    expect(assessCreateMode(draft)).toEqual({
      invalid: [],
      command: {
        name: 'Quick play',
        language: 'en-EN',
        totalRounds: 5,
        totalHintsForRound: 0,
        totalSecondsForRespond: 45,
        maxPoints: 1000,
        percentageOfSimilarity: null,
      },
    });
    expect(
      assessCreateMode({ ...draft, description: '  A shorter session.  ' }).command?.description,
    ).toBe('A shorter session.');
  });

  it('rejects whitespace names, unknown languages, long descriptions and invalid round settings', () => {
    expect(
      assessCreateMode({
        ...draft,
        name: '   ',
        language: 'de-DE',
        description: 'x'.repeat(1001),
        totalRounds: '51',
      }),
    ).toEqual({ command: null, invalid: ['totalRounds', 'name', 'description', 'language'] });
  });
});
