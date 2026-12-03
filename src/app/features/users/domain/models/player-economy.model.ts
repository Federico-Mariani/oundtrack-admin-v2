export interface PlayerEconomy {
  readonly wallet: {
    readonly balance: number;
    readonly latestBalance: number | null;
    readonly ledgerSum: number;
    readonly reconciled: boolean;
  };
  readonly inventory: ReadonlyArray<{
    readonly itemId: string;
    readonly name: string;
    readonly owned: number;
    readonly reserved: number;
    readonly available: number;
  }>;
}

export interface PlayerTransaction {
  readonly id: string;
  readonly reason: string;
  readonly reference: string;
  readonly delta: number;
  readonly balanceAfter: number;
  readonly createdAt: number;
}

export const PlayerOrderKind = { Purchase: 'purchase', Refund: 'refund' } as const;
export type PlayerOrderKind = (typeof PlayerOrderKind)[keyof typeof PlayerOrderKind];

export const PlayerOrderChannel = { Coins: 'COINS' } as const;

export interface PlayerOrder {
  readonly id: string;
  readonly orderId: string;
  readonly originalOrderId: string | null;
  readonly itemName: string;
  readonly kind: PlayerOrderKind;
  readonly channel: string;
  readonly quantity: number;
  readonly total: number;
  readonly createdAt: number;
}
