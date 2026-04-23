/**
 * Dispute Eligibility
 *
 * Determines whether a customer can file a dispute on a transaction.
 *
 * Business Rules:
 *   1. Transaction must be POSTED (PENDING transactions can't be disputed
 *      — if the customer doesn't recognize a pending auth, they can simply
 *      contact support before it settles).
 *   2. Must be within DISPUTE_ELIGIBILITY_DAYS of the postedAt timestamp.
 *   3. A single transaction cannot have two active (PENDING/UNDER_REVIEW)
 *      disputes.
 *   4. Dispute amount cannot exceed the transaction amount.
 *
 * V1 Limitations:
 *   - No photo/document upload for evidence.
 *   - No automatic approval path — all disputes are admin-reviewed.
 */

import { Transaction, Dispute } from '@prisma/client'
import { TransactionStatus, DisputeStatus } from '@/lib/enums'
import { DisputeEligibility } from './types'
import { DISPUTE_ELIGIBILITY_DAYS } from '@/lib/constants'
import { isWithinDisputeWindow } from '@/domain/transaction/lifecycle'

export interface TransactionWithDisputes extends Transaction {
  disputes: Dispute[]
}

export function checkDisputeEligibility(
  tx: TransactionWithDisputes,
  requestedAmount: number,
  currentTime: Date = new Date()
): DisputeEligibility {
  if (tx.status !== TransactionStatus.POSTED) {
    return {
      isEligible: false,
      reason: 'TRANSACTION_NOT_POSTED',
      maxAmount: 0,
    }
  }

  if (!isWithinDisputeWindow(tx, currentTime)) {
    return {
      isEligible: false,
      reason: 'DISPUTE_WINDOW_EXPIRED',
      maxAmount: 0,
    }
  }

  const hasActiveDispute = tx.disputes.some(
    (d) => d.status === DisputeStatus.PENDING || d.status === DisputeStatus.UNDER_REVIEW
  )
  if (hasActiveDispute) {
    return {
      isEligible: false,
      reason: 'ALREADY_DISPUTED',
      maxAmount: 0,
    }
  }

  const transactionAbs = Math.abs(tx.amount)
  if (requestedAmount > transactionAbs) {
    return {
      isEligible: false,
      reason: 'AMOUNT_EXCEEDS_TRANSACTION',
      maxAmount: transactionAbs,
    }
  }

  return { isEligible: true, reason: null, maxAmount: transactionAbs }
}

export function getIneligibilityMessage(reason: DisputeEligibility['reason']): string {
  switch (reason) {
    case 'TRANSACTION_NOT_POSTED': return 'Only posted transactions can be disputed.'
    case 'DISPUTE_WINDOW_EXPIRED': return `Disputes must be filed within ${DISPUTE_ELIGIBILITY_DAYS} days of posting.`
    case 'ALREADY_DISPUTED':       return 'This transaction already has an active dispute.'
    case 'AMOUNT_EXCEEDS_TRANSACTION': return 'Dispute amount cannot exceed the transaction amount.'
    default: return 'This transaction is not eligible for dispute.'
  }
}
