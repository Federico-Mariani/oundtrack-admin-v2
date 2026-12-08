export const MaintenancePhase = {
  Open: 'open',
  Draining: 'draining',
  Closed: 'closed',
} as const;

export type MaintenancePhase = (typeof MaintenancePhase)[keyof typeof MaintenancePhase];

export interface MaintenanceSnapshot {
  readonly phase: MaintenancePhase;
  readonly revision: number;
  readonly updatedAt: string | null;
  readonly activeGames: number | null;
  readonly activeMatches: number | null;
}

export function newestMaintenanceSnapshot(
  current: MaintenanceSnapshot | null,
  observed: MaintenanceSnapshot,
): MaintenanceSnapshot {
  if (
    current &&
    (observed.revision < current.revision ||
      // Closing an already requested drain may keep the request revision.
      (observed.revision === current.revision &&
        current.phase === MaintenancePhase.Closed &&
        observed.phase !== MaintenancePhase.Closed))
  ) {
    return current;
  }
  return observed;
}
