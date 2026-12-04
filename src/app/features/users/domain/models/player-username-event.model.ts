export const UsernameEventAction = { Claim: 'claim', Change: 'change', Grant: 'grant' } as const;
export type UsernameEventAction = (typeof UsernameEventAction)[keyof typeof UsernameEventAction];

export interface PlayerUsernameEvent {
  readonly id: string;
  readonly actorId: string;
  readonly action: UsernameEventAction;
  readonly previousFullUsername: string | null;
  readonly nextFullUsername: string | null;
  readonly createdAt: number;
}
