export const InfrastructureStatus = {
  Disabled: 'disabled',
  Available: 'available',
  Partial: 'partial',
  Unavailable: 'unavailable',
} as const;

export type InfrastructureStatus = (typeof InfrastructureStatus)[keyof typeof InfrastructureStatus];
