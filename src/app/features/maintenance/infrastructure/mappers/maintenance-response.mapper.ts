import type { MaintenanceSnapshot } from '../../domain/models/maintenance.model';

export function unwrapMaintenance(response: unknown): MaintenanceSnapshot {
  const snapshot = isRecord(response) ? response['data'] : null;
  if (!isRecord(snapshot)) throw new Error('Invalid maintenance envelope');
  const active = snapshot['active'];
  const revision = snapshot['revision'];
  const updatedAt = snapshot['updatedAt'];
  if (
    typeof active !== 'boolean' ||
    typeof revision !== 'number' ||
    !Number.isSafeInteger(revision) ||
    revision < 0 ||
    !(
      updatedAt === null ||
      (typeof updatedAt === 'string' && Number.isFinite(Date.parse(updatedAt)))
    )
  )
    throw new Error('Invalid maintenance state');
  return { active, revision, updatedAt };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
