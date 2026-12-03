import { fitTimelineDuration, timelineDurationBounds } from './timeline-duration.view-model';

describe('Timeline duration', () => {
  it('uses the operation schema, excluding fixed-duration steps', () => {
    const time = { type: 'integer', minimum: 0, maximum: 10000 } as const;
    expect(timelineDurationBounds({ $defs: { time } }, { $ref: '#/$defs/time' })).toEqual({
      minimum: 0,
      maximum: 10000,
    });
    expect(timelineDurationBounds({}, { ...time, const: 0 })).toBeNull();
  });

  it('rounds and clamps edits to supported milliseconds', () => {
    const bounds = { minimum: 20, maximum: 5000 };
    expect(fitTimelineDuration(1000.6, bounds)).toBe(1001);
    expect(fitTimelineDuration(-200, bounds)).toBe(20);
    expect(fitTimelineDuration(6000, bounds)).toBe(5000);
  });
});
