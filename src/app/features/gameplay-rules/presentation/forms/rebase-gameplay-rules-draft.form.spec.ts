import { gameplayRulesFixture } from '../../testing/gameplay-rules.fixture';
import { createGameplayRulesDraft } from './gameplay-rules-draft.form';
import { rebaseGameplayRulesDraft } from './rebase-gameplay-rules-draft.form';

describe('rebaseGameplayRulesDraft', () => {
  it('keeps disjoint edits without replacing newly published values', () => {
    const original = createGameplayRulesDraft(gameplayRulesFixture());
    const local = { ...original, experience: { ...original.experience, win: '20' } };
    const latest = {
      ...original,
      overrideMaxPoints: true,
      maxPoints: '90',
      experience: {
        ...original.experience,
        hintWeights: { ...original.experience.hintWeights, year: '8' },
      },
    };
    const next = rebaseGameplayRulesDraft(original, local, latest);
    expect(next.overlapCount).toBe(0);
    expect(next.draft.maxPoints).toBe('90');
    expect(next.draft.experience.win).toBe('20');
    expect(next.draft.experience.hintWeights.year).toBe('8');
  });

  it('counts overlapping scalar and tier edits but does not count identical edits', () => {
    const original = createGameplayRulesDraft(gameplayRulesFixture());
    const local = {
      ...original,
      experience: { ...original.experience, win: '20', draw: '10' },
      tiers: [{ id: 8, maxElapsedSeconds: '5', bonus: '100' }],
    };
    const latest = {
      ...original,
      experience: { ...original.experience, win: '30', draw: '10' },
      tiers: [{ id: 0, maxElapsedSeconds: '8', bonus: '70' }],
    };
    const next = rebaseGameplayRulesDraft(original, local, latest);
    expect(next.overlapCount).toBe(2);
    expect(next.draft.experience.win).toBe('20');
    expect(next.draft.experience.draw).toBe('10');
    expect(next.draft.tiers).toEqual(local.tiers);
  });
});
