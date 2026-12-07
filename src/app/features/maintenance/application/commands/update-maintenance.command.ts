export interface UpdateMaintenanceCommand {
  readonly active: boolean;
  readonly expectedRevision: number;
}
