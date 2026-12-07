export interface MaintenanceSnapshot {
  readonly active: boolean;
  readonly revision: number;
  readonly updatedAt: string | null;
}
