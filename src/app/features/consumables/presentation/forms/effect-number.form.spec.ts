import {
  displayEffectNumber,
  EffectUnit,
  effectUnit,
  parseEffectNumber,
} from './effect-number.form';

describe('Editor measurement units', () => {
  it('converts exact fractional seconds and does not round invalid fractions into a valid time', () => {
    expect(parseEffectNumber('1,001', EffectUnit.Seconds)).toBe(1001);
    expect(parseEffectNumber('0.0001', EffectUnit.Seconds)).toBe(0.1);
    expect(parseEffectNumber('1,', EffectUnit.Seconds)).toBe('1,');
    expect(parseEffectNumber('', EffectUnit.Seconds)).toBe('');
    expect(displayEffectNumber(350, EffectUnit.Seconds)).toBe(0.35);
  });
  it('scales percentages including fractional feedback bounds, but preserves speeds and counts', () => {
    expect(effectUnit('feedback', { type: 'number', minimum: 0.001, maximum: 0.99 })).toBe(
      EffectUnit.Percent,
    );
    expect(parseEffectNumber('0,1', EffectUnit.Percent)).toBe(0.001);
    expect(displayEffectNumber(0.57, EffectUnit.Percent)).toBe(57);
    expect(effectUnit('value', { type: 'number', minimum: 0.1, maximum: 8 })).toBe(
      EffectUnit.Plain,
    );
    expect(effectUnit('columns', { type: 'integer', minimum: 1, maximum: 8 })).toBe(
      EffectUnit.Plain,
    );
  });
});
