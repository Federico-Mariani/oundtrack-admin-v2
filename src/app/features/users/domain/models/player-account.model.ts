export interface PlayerAccount {
  readonly id: string;
  readonly email: string;
  readonly avatarUrl?: string | null;
  readonly fullUsername: string | null;
  readonly emailVerified: boolean;
  readonly usernameChangeCredits: number;
  readonly createdAt: number;
}
export interface SupportPage<T> {
  readonly items: ReadonlyArray<T>;
  readonly nextCursor: string | null;
}
