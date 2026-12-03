export interface WalletReconciliation {
  readonly balance: number;
  readonly latestBalance: number;
  readonly ledgerSum: number;
  readonly reconciled: boolean;
}
