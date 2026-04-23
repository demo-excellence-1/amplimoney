/**
 * Account Service
 *
 * Read-side orchestration for a customer's accounts, cards and the
 * transaction feed rendered throughout /app/*.
 */

import { prisma } from '@/lib/db'

export class AccountService {
  /** All accounts owned by a customer, newest first. */
  async listForCustomer(customerId: string) {
    return prisma.account.findMany({
      where: { customerId },
      orderBy: [{ subtype: 'asc' }, { openedAt: 'asc' }],
      include: { cards: true },
    })
  }

  /** Account detail with the 50 most recent transactions. */
  async getAccountWithTransactions(accountId: string) {
    return prisma.account.findUnique({
      where: { id: accountId },
      include: {
        cards: true,
        transactions: {
          orderBy: { createdAt: 'desc' },
          take: 50,
        },
      },
    })
  }

  /** Recent transactions across all of a customer's accounts. */
  async recentTransactions(customerId: string, limit = 15) {
    return prisma.transaction.findMany({
      where: { account: { customerId } },
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: { account: true },
    })
  }

  async summaryTotals(customerId: string) {
    const accounts = await prisma.account.findMany({
      where: { customerId },
    })
    const deposits = accounts
      .filter((a) => a.type !== 'CREDIT_CARD')
      .reduce((sum, a) => sum + a.balance, 0)
    const owed = accounts
      .filter((a) => a.type === 'CREDIT_CARD')
      .reduce((sum, a) => sum + Math.abs(Math.min(0, a.balance)), 0)
    return { totalDeposits: deposits, totalCreditOwed: owed }
  }
}

export const accountService = new AccountService()
