import { gameplayRulesFixture } from '../../testing/gameplay-rules.fixture';
import { createGameplayRulesDraft, sameGameplayRulesDraft } from './gameplay-rules-draft.form';
import { assessGameplayRules, RuleFieldIssue } from './gameplay-rules-validation.form';

describe('Gameplay rules editor validation', () => {
  const snapshot = gameplayRulesFixture();

  it('round-trips an existing published version without inserting user-editable metadata', () => {
    const { roundScoring, experience } = snapshot;
    expect(assessGameplayRules(createGameplayRulesDraft(snapshot))).toEqual({
      errors: {},
      rules: { roundScoring, experience },
    });
  });

  it('requires a positive explicit maximum while preserving the per-mode fallback', () => {
    const values = createGameplayRulesDraft(snapshot);
    for (const maxPoints of ['', '0']) {
      expect(
        assessGameplayRules({ ...values, overrideMaxPoints: true, maxPoints }).errors['maxPoints'],
      ).toBe(RuleFieldIssue.Maximum);
    }
    expect(
      assessGameplayRules({ ...values, overrideMaxPoints: true, maxPoints: '1' }).rules
        ?.roundScoring.maxPoints,
    ).toBe(1);
    expect(
      assessGameplayRules({ ...values, maxPoints: '0' }).rules?.roundScoring.maxPoints,
    ).toBeNull();
  });

  it('rejects duplicate thresholds, negative / fractional rewards and the inverted streak bounds', () => {
    const values = createGameplayRulesDraft(snapshot);
    const result = assessGameplayRules({
      ...values,
      tiers: [
        { id: 8, maxElapsedSeconds: '5', bonus: '1.5' },
        { id: 10, maxElapsedSeconds: '5', bonus: '-1' },
      ],
      experience: { ...values.experience, streakStep: '11', streakMax: '10' },
    });
    expect(result.rules).toBeNull();
    expect(result.errors).toEqual({
      'tier.8.bonus': RuleFieldIssue.Amount,
      'tier.10.seconds': RuleFieldIssue.Ordered,
      'tier.10.bonus': RuleFieldIssue.Amount,
      streakMax: RuleFieldIssue.Streak,
    });
  });

  it('does not count re-created rows or a hidden disabled maximum as changes', () => {
    const values = createGameplayRulesDraft(snapshot);
    expect(
      sameGameplayRulesDraft(values, {
        ...values,
        maxPoints: '200',
        tiers: values.tiers.map((tier) => ({ ...tier, id: tier.id + 4 })),
      }),
    ).toBe(true);
    expect(sameGameplayRulesDraft(values, { ...values, tiers: [] })).toBe(false);
  });
});
