export const ServiceHealth = { Healthy: 'healthy', Unavailable: 'unavailable' } as const;
type ServiceHealth = (typeof ServiceHealth)[keyof typeof ServiceHealth];

export interface ServerHealth {
  readonly capturedAt: string;
  readonly uptimeSeconds: number;
  readonly memory: { readonly rssBytes: number; readonly heapUsedBytes: number };
  readonly services: { readonly mysql: ServiceHealth; readonly redis: ServiceHealth };
}
