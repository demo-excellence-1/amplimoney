/**
 * Subscription Service
 *
 * Gap #1 surface — LIMITATION_SUBSCRIPTION_HUB.
 *
 * This service is deliberately incomplete. `listDetected()` calls
 * domain/subscription/detect.ts which throws, so the UI uses
 * `listRecurringTransactionSubstrate()` instead: a naive pass over the
 * Transaction table that returns duplicate merchants as-is, with no
 * grouping, no cadence detection, no price-change alerts, and no cancel
 * action.
 *
 * That stub output is what the `/app/subscriptions` page renders behind
 * a "Coming soon" banner. Nadine Harper's support ticket directly names
 * this missing feature as her "number one ask."
 *
 * See src/domain/subscription/detect.ts for the full spec.
 */

import { prisma } from '@/lib/db'
import { detectRecurringCharges } from '@/domain/subscription/detect'
import { DetectedSubscription } from '@/domain/subscription/types'

export class SubscriptionService {
  /** Persisted subscriptions for a customer. Currently always empty —
   *  no code populates this table. */
  async listPersisted(customerId: string) {
    return prisma.subscription.findMany({
      where: { customerId },
      orderBy: { nextChargeDate: 'asc' },
    })
  }

  /**
   * Run the (not-yet-written) detector against a customer's transactions.
   * Throws until the detector is implemented.
   */
  async listDetected(customerId: string): Promise<DetectedSubscription[]> {
    const transactions = await prisma.transaction.findMany({
      where: { account: { customerId } },
      orderBy: { createdAt: 'desc' },
      take: 500,
    })
    // This throws today. See LIMITATION_SUBSCRIPTION_HUB.
    return detectRecurringCharges(transactions)
  }

  /**
   * Stopgap for the UI: return a best-effort list of recurring-looking
   * transactions by grouping on merchantName. No cadence logic, no
   * dedup of name variants, no amount normalization.
   *
   * This is the "raw substrate" the detector is supposed to consume.
   */
  async listRecurringTransactionSubstrate(customerId: string) {
    const transactions = await prisma.transaction.findMany({
      where: { account: { customerId }, type: 'DEBIT' },
      orderBy: { createdAt: 'desc' },
      take: 500,
    })

    const byMerchant = new Map<
      string,
      { merchantName: string; count: number; lastAmount: number; lastSeen: Date }
    >()

    for (const tx of transactions) {
      if (!tx.merchantName) continue
      const key = tx.merchantName
      const current = byMerchant.get(key) ?? {
        merchantName: tx.merchantName,
        count: 0,
        lastAmount: 0,
        lastSeen: tx.createdAt,
      }
      current.count += 1
      current.lastAmount = tx.amount
      if (tx.createdAt > current.lastSeen) current.lastSeen = tx.createdAt
      byMerchant.set(key, current)
    }

    return Array.from(byMerchant.values())
      .filter((m) => m.count >= 2)
      .sort((a, b) => b.count - a.count)
  }
}

export const subscriptionService = new SubscriptionService()
