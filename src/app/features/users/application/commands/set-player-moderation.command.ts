export interface SetPlayerModerationCommand {
  readonly id: string;
  readonly operationId: string;
  readonly blocked: boolean;
  readonly reason: string;
  readonly expectedRevision: string | null;
}
