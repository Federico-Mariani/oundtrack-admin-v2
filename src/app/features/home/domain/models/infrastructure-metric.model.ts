export const InfrastructureMetric = {
  Status: 'statusCheckFailed',
  Cpu: 'cpu',
  Credits: 'credits',
  NetworkIn: 'networkIn',
  NetworkOut: 'networkOut',
} as const;

export type InfrastructureMetric = (typeof InfrastructureMetric)[keyof typeof InfrastructureMetric];
