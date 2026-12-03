export const VerificationFilter = {
  All: '',
  Verified: 'verified',
  Unverified: 'unverified',
} as const;
export type VerificationFilter = (typeof VerificationFilter)[keyof typeof VerificationFilter];
export interface UsersDirectoryQuery {
  readonly search: string;
  readonly verification: VerificationFilter;
  readonly after?: string;
}

export interface PlayerQuery {
  readonly id: string;
}

export interface PlayerHistoryQuery extends PlayerQuery {
  readonly before?: string;
}
