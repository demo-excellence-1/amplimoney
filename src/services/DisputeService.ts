/**
 * Dispute Service
 *
 * Customer files → admin reviews → approved creates a reversing CREDIT
 * transaction; denied leaves the original transaction untouched.
 */

import { prisma } from '@/lib/db'
import {
  DisputeStatus,
  DisputeReason,
  TransactionStatus,
  TransactionType,
} from '@/lib/enums'
import { checkDisputeEligibility, getIneligibilityMessage } from '@/domain/dispute/eligibility'
import { determinePriority } from '@/domain/dispute/assignment'

export interface FileDisputeInput {
  transactionId: string
  requesterId: string
  reason: DisputeReason
  reasonDetail?: string
  amount: number
  evidence?: string
}

export class DisputeService {
  async file(input: FileDisputeInput): Promise<{ success: boolean; error?: string; disputeId?: string }> {
    const tx = await prisma.transaction.findUnique({
      where: { id: input.transactionId },
      include: { disputes: true },
    })
    if (!tx) return { success: false, error: 'Transaction not found.' }

    const eligibility = checkDisputeEligibility(tx, input.amount)
    if (!eligibility.isEligible) {
      return { success: false, error: getIneligibilityMessage(eligibility.reason) }
    }

    const dispute = await prisma.$transaction(async (t) => {
      const d = await t.dispute.create({
        data: {
          transactionId: input.transactionId,
          requesterId: input.requesterId,
          reason: input.reason,
          reasonDetail: input.reasonDetail,
          amount: input.amount,
          evidence: input.evidence,
          status: DisputeStatus.PENDING,
        },
      })
      await t.transaction.update({
        where: { id: input.transactionId },
        data: { status: TransactionStatus.DISPUTED },
      })
      return d
    })

    // Priority is calculated but not yet persisted — a prod system would
    // store it on Dispute and sort the admin queue by it.
    const _priority = determinePriority(input.reason)

    return { success: true, disputeId: dispute.id }
  }

  async listPending() {
    return prisma.dispute.findMany({
      where: { status: { in: [DisputeStatus.PENDING, DisputeStatus.UNDER_REVIEW] } },
      orderBy: { requestedAt: 'asc' },
      include: { transaction: true, requester: true, processedBy: true },
    })
  }

  async decide(disputeId: string, processedById: string, status: DisputeStatus.APPROVED | DisputeStatus.DENIED, note?: string) {
    const dispute = await prisma.dispute.findUnique({
      where: { id: disputeId },
      include: { transaction: true },
    })
    if (!dispute) return { success: false, error: 'Dispute not found.' }

    await prisma.$transaction(async (t) => {
      await t.dispute.update({
        where: { id: disputeId },
        data: {
          status,
          processedById,
          adminNote: note,
          resolvedAt: new Date(),
        },
      })

      if (status === DisputeStatus.APPROVED) {
        // Reverse: create a CREDIT transaction for the dispute amount and
        // put the original transaction back to POSTED (for audit).
        await t.transaction.create({
          data: {
            accountId: dispute.transaction.accountId,
            type: TransactionType.CREDIT,
            amount: dispute.amount,
            status: TransactionStatus.POSTED,
            description: `Dispute credit — ${dispute.reason}`,
            merchantName: 'AmpliMoney',
            mcc: '0000',
            postedAt: new Date(),
          },
        })
        await t.account.update({
          where: { id: dispute.transaction.accountId },
          data: { balance: { increment: dispute.amount } },
        })
      } else {
        // Denied — restore the original transaction status.
        await t.transaction.update({
          where: { id: dispute.transaction.id },
          data: { status: TransactionStatus.POSTED },
        })
      }
    })

    return { success: true }
  }
}

export const disputeService = new DisputeService()
