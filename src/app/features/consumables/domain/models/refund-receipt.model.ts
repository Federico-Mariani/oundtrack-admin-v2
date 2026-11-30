export interface RefundReceipt {
  readonly orderId: string;
  readonly originalOrderId: string | null;
  readonly quantity: number;
  readonly unitPrice: number;
  readonly total: number;
  readonly balanceAfter: number;
  readonly createdAt: number;
  readonly item: { readonly code: string; readonly version: number };
}
