import { summarizeActivity } from './activity-totals.model';

describe('Overview activity totals', () => {
  it('starts each period at zero and sums the recorded match modes without double-counting ranked', () => {
    expect(summarizeActivity([])).toEqual({ registrations: 0, matches: 0, ranked: 0 });
    expect(
      summarizeActivity([
        {
          date: '2026-12-03',
          registrations: 3,
          rankedMatches: 1,
          friendlyMatches: 2,
          soloMatches: 0,
        },
        {
          date: '2026-12-04',
          registrations: 1,
          rankedMatches: 0,
          friendlyMatches: 0,
          soloMatches: 4,
        },
      ]),
    ).toEqual({ registrations: 4, matches: 7, ranked: 1 });
  });
});
