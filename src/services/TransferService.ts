/**
 * Transfer Service
 *
 * Orchestrates money movement:
 *   - Internal transfers between a customer's own accounts
 *   - Zelle / ACH / wire transfers to saved external payees
 *
 * The service calls domain rules for validation and writes a Transfer row
 * + two Transaction rows in a single Prisma transaction so ledger entries
 * never drift from the movement record.
 */

import { prisma } from '@/lib/db'
import { Transfer } from '@prisma/client'
import {
  TransferRail,
  TransferStatus,
  TransactionStatus,
  TransactionType,
} from '@/lib/enums'
import { validateTransfer } from '@/domain/transfer/validation'
import { calculateTransferFee } from '@/domain/fee/calculation'
import { TransferInput } from '@/domain/transfer/types'

export interface TransferResult {
  success: boolean
  transfer?: Transfer
  error?: string
}

export class TransferService {
  /** Sum of completed/pending transfers on a rail in the current calendar day. */
  private async usedTodayOnRail(accountId: string, rail: TransferRail): Promise<number> {
    const startOfDay = new Date()
    startOfDay.setHours(0, 0, 0, 0)

    const transfers = await prisma.transfer.findMany({
      where: {
        fromAccountId: accountId,
        rail,
        createdAt: { gte: startOfDay },
        status: { in: [TransferStatus.PENDING, TransferStatus.COMPLETED, TransferStatus.SCHEDULED] },
      },
    })
    return transfers.reduce((sum, t) => sum + t.amount, 0)
  }

  async createTransfer(input: TransferInput): Promise<TransferResult> {
    const fromAccount = await prisma.account.findUnique({ where: { id: input.fromAccountId } })
    if (!fromAccount) return { success: false, error: 'Source account not found.' }

    const usedToday = await this.usedTodayOnRail(input.fromAccountId, input.rail)
    const validation = validateTransfer(input, fromAccount, usedToday)
    if (!validation.isValid) {
      return { success: false, error: validation.errors[0].message }
    }

    const fee = calculateTransferFee(input.rail, input.amount)
    const completesImmediately =
      input.rail === TransferRail.INTERNAL || input.rail === TransferRail.ZELLE
    const transferStatus = completesImmediately ? TransferStatus.COMPLETED : TransferStatus.PENDING

    const transfer = await prisma.$transaction(async (tx) => {
      const created = await tx.transfer.create({
        data: {
          fromAccountId: input.fromAccountId,
          toAccountId: input.toAccountId,
          externalPayeeId: input.externalPayeeId,
          amount: input.amount,
          memo: input.memo,
          rail: input.rail,
          status: transferStatus,
          scheduledFor: input.scheduledFor,
          completedAt: completesImmediately ? new Date() : null,
        },
      })

      // Debit ledger entry on source account
      await tx.transaction.create({
        data: {
          accountId: input.fromAccountId,
          type: TransactionType.TRANSFER,
          amount: -input.amount,
          status: completesImmediately ? TransactionStatus.POSTED : TransactionStatus.PENDING,
          description: describeOutbound(input),
          merchantName: describeOutbound(input),
          mcc: '0000',
          postedAt: completesImmediately ? new Date() : null,
        },
      })

      // Credit ledger entry on destination account for internal transfers only
      if (input.rail === TransferRail.INTERNAL && input.toAccountId) {
        await tx.transaction.create({
          data: {
            accountId: input.toAccountId,
            type: TransactionType.TRANSFER,
            amount: input.amount,
            status: TransactionStatus.POSTED,
            description: `Transfer from ${fromAccount.nickname ?? 'account'}`,
            merchantName: 'Internal transfer',
            mcc: '0000',
            postedAt: new Date(),
          },
        })

        // Update balances (simplified: no overdraft protection modeled)
        await tx.account.update({ where: { id: input.fromAccountId }, data: { balance: { decrement: input.amount } } })
        await tx.account.update({ where: { id: input.toAccountId }, data: { balance: { increment: input.amount } } })
      } else {
        // External rail: decrement source account balance at completion
        await tx.account.update({ where: { id: input.fromAccountId }, data: { balance: { decrement: input.amount } } })
      }

      // Apply wire/ACH fee on source account as a separate FEE transaction
      if (fee > 0) {
        await tx.transaction.create({
          data: {
            accountId: input.fromAccountId,
            type: TransactionType.FEE,
            amount: -fee,
            status: TransactionStatus.POSTED,
            description: `${input.rail} transfer fee`,
            merchantName: 'AmpliMoney',
            mcc: '0000',
            postedAt: new Date(),
          },
        })
        await tx.account.update({ where: { id: input.fromAccountId }, data: { balance: { decrement: fee } } })
      }

      return created
    })

    return { success: true, transfer }
  }
}

function describeOutbound(input: TransferInput): string {
  if (input.rail === TransferRail.INTERNAL) return 'Transfer out'
  if (input.rail === TransferRail.ZELLE) return 'Zelle payment'
  if (input.rail === TransferRail.ACH) return 'ACH payment'
  return 'Wire transfer'
}

export const transferService = new TransferService()
