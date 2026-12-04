export interface PlayerModeration {
  readonly blocked: boolean;
  readonly canModerate: boolean;
  readonly revision: string | null;
  readonly items: ReadonlyArray<{
    readonly id: string;
    readonly actorId: string | null;
    readonly blocked: boolean;
    readonly reason: string;
    readonly createdAt: number;
  }>;
  readonly nextCursor: string | null;
}
