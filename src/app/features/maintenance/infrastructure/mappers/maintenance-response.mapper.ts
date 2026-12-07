import { MaintenancePhase, type MaintenanceSnapshot } from '../../domain/models/maintenance.model';

export function unwrapMaintenance(response: unknown): MaintenanceSnapshot {
  const snapshot = isRecord(response) ? response['data'] : null;
  if (!isRecord(snapshot)) throw new Error('Invalid maintenance envelope');
  const phase = snapshot['phase'];
  const active = snapshot['active'];
  const revision = snapshot['revision'];
  const updatedAt = snapshot['updatedAt'];
  const activeGames = snapshot['activeGames'];
  const activeMatches = snapshot['activeMatches'];
  // An old API only exposes a boolean. Do not enable a control that would close it immediately.
  if (
    !isPhase(phase) ||
    active !== (phase === MaintenancePhase.Closed) ||
    !isNonnegativeInteger(revision) ||
    !(
      updatedAt === null ||
      (typeof updatedAt === 'string' && Number.isFinite(Date.parse(updatedAt)))
    ) ||
    !(activeGames === null || isNonnegativeInteger(activeGames)) ||
    !(activeMatches === null || isNonnegativeInteger(activeMatches))
  ) {
    throw new Error('Invalid maintenance state');
  }
  return { phase, revision, updatedAt, activeGames, activeMatches };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isPhase(value: unknown): value is MaintenancePhase {
  return (
    value === MaintenancePhase.Open ||
    value === MaintenancePhase.Draining ||
    value === MaintenancePhase.Closed
  );
}

function isNonnegativeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}
