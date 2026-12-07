import { MaintenancePhase } from '../../domain/models/maintenance.model';
import { unwrapMaintenance } from './maintenance-response.mapper';

describe('Maintenance response', () => {
  const snapshot = {
    active: false,
    phase: MaintenancePhase.Open,
    revision: 0,
    updatedAt: null,
    activeGames: 0,
    activeMatches: 0,
  };

  it('distinguishes a scheduled shutdown from both open and closed', () => {
    expect(unwrapMaintenance({ data: snapshot }).phase).toBe(MaintenancePhase.Open);
    expect(
      unwrapMaintenance({
        data: { ...snapshot, phase: MaintenancePhase.Draining, activeGames: 3, activeMatches: 2 },
      }),
    ).toMatchObject({ phase: MaintenancePhase.Draining, activeGames: 3, activeMatches: 2 });
    expect(
      unwrapMaintenance({
        data: { ...snapshot, phase: MaintenancePhase.Closed, active: true },
      }).phase,
    ).toBe(MaintenancePhase.Closed);
  });

  it('does not trust an old API that would bypass scheduling', () => {
    expect(() =>
      unwrapMaintenance({ data: { active: false, revision: 0, updatedAt: null } }),
    ).toThrow();
  });

  it('leaves unavailable counts unknown and rejects misleading or malformed states', () => {
    expect(
      unwrapMaintenance({
        data: {
          ...snapshot,
          phase: MaintenancePhase.Draining,
          activeGames: null,
          activeMatches: null,
        },
      }),
    ).toMatchObject({ activeGames: null, activeMatches: null });
    expect(() =>
      unwrapMaintenance({ data: { ...snapshot, phase: MaintenancePhase.Draining, active: true } }),
    ).toThrow();
    expect(() => unwrapMaintenance({ data: { ...snapshot, activeGames: -1 } })).toThrow();
    expect(() => unwrapMaintenance(null)).toThrow();
  });
});
