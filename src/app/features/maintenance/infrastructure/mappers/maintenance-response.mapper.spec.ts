import { unwrapMaintenance } from './maintenance-response.mapper';

describe('Maintenance response', () => {
  it('distinguishes an active outage from the default inactive state', () => {
    expect(unwrapMaintenance({ data: { active: false, revision: 0, updatedAt: null } })).toEqual({
      active: false,
      revision: 0,
      updatedAt: null,
    });
    expect(
      unwrapMaintenance({
        data: { active: true, revision: 4, updatedAt: '2026-12-07T10:00:00.000Z' },
      }).active,
    ).toBe(true);
  });

  it('does not present a missing or malformed response as a live outage or healthy app', () => {
    expect(() =>
      unwrapMaintenance({ data: { active: 'false', revision: 0, updatedAt: null } }),
    ).toThrow();
    expect(() =>
      unwrapMaintenance({ data: { active: false, revision: -1, updatedAt: null } }),
    ).toThrow();
    expect(() => unwrapMaintenance(null)).toThrow();
  });
});
