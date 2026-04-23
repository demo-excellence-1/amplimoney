import { TransactionStatus } from '@/lib/enums'

export interface TransactionStatusTransition {
  isAllowed: boolean
  reason: string | null
}

export const TRANSACTION_STATUS_TRANSITIONS: Record<string, string[]> = {
  [TransactionStatus.PENDING]: [TransactionStatus.POSTED, TransactionStatus.FAILED],
  [TransactionStatus.POSTED]:  [TransactionStatus.DISPUTED],
  [TransactionStatus.FAILED]:  [],
  [TransactionStatus.DISPUTED]:[TransactionStatus.POSTED], // resolved in favor of merchant
}
