/**
 * Transaction Lifecycle
 *
 * PENDING → POSTED → (DISPUTED → POSTED)
 *        ↘ FAILED
 *
 * Pending authorizations age into POSTED after settlement (T+1 for card
 * networks, T+0 for same-day). Disputes move a POSTED row to DISPUTED and,
 * depending on the dispute resolution, back to POSTED (upheld merchant)
 * or negated by a CREDIT transaction (upheld customer).
 *
 * Business Rules:
 *   1. Only PENDING → POSTED/FAILED and POSTED → DISPUTED/POSTED transitions
 *      are permitted.
 *   2. Settlement window depends on rail (see constants.ts).
 *   3. Disputes can only be filed within DISPUTE_ELIGIBILITY_DAYS of the
 *      postedAt timestamp.
 */

import { Transaction } from '@prisma/client'
import { TransactionStatus } from '@/lib/enums'
import {
  TransactionStatusTransition,
  TRANSACTION_STATUS_TRANSITIONS,
} from './types'
import { DISPUTE_ELIGIBILITY_DAYS } from '@/lib/constants'

export function canTransitionToStatus(
  current: TransactionStatus | string,
  next: TransactionStatus | string
): TransactionStatusTransition {
  const allowed = TRANSACTION_STATUS_TRANSITIONS[current] || []
  if (allowed.includes(next)) return { isAllowed: true, reason: null }
  return {
    isAllowed: false,
    reason: `Cannot transition transaction from ${current} to ${next}.`,
  }
}

export function isWithinDisputeWindow(
  tx: Transaction,
  currentTime: Date = new Date()
): boolean {
  if (!tx.postedAt) return false
  const diffMs = currentTime.getTime() - tx.postedAt.getTime()
  const diffDays = diffMs / (1000 * 60 * 60 * 24)
  return diffDays <= DISPUTE_ELIGIBILITY_DAYS
}

export function getStatusMessage(status: TransactionStatus): string {
  switch (status) {
    case TransactionStatus.PENDING:  return 'Pending'
    case TransactionStatus.POSTED:   return 'Posted'
    case TransactionStatus.FAILED:   return 'Failed'
    case TransactionStatus.DISPUTED: return 'Disputed'
    default: return status
  }
}
