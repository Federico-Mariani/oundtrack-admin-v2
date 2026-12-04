import type { RefundPurchaseCommand } from '../../../application/commands/refund-purchase.command';
import type { PlayerOrder } from '../../../domain/models/player-economy.model';

export interface RefundConfirmationData {
  readonly userId: string;
  readonly command: RefundPurchaseCommand;
  readonly order: PlayerOrder;
}
