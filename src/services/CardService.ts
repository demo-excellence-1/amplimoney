/**
 * Card Service
 *
 * Read-side for a customer's cards + simple lock/unlock and virtual-card
 * issuance stubs.
 */

import { prisma } from '@/lib/db'
import { CardStatus } from '@/lib/enums'

export class CardService {
  async listForCustomer(customerId: string) {
    return prisma.card.findMany({
      where: { account: { customerId } },
      include: { account: true },
      orderBy: { createdAt: 'asc' },
    })
  }

  async setStatus(cardId: string, status: CardStatus) {
    return prisma.card.update({ where: { id: cardId }, data: { status } })
  }

  /** Issue a new virtual card linked to a credit account. Stubbed — the
   *  real flow would also call the card issuer-processor API. */
  async issueVirtualCard(accountId: string) {
    const last4 = Math.floor(1000 + Math.random() * 9000).toString()
    const expiresAt = new Date()
    expiresAt.setFullYear(expiresAt.getFullYear() + 4)
    return prisma.card.create({
      data: {
        accountId,
        type: 'CREDIT',
        network: 'VISA',
        last4,
        status: CardStatus.ACTIVE,
        isVirtual: true,
        expiresAt,
      },
    })
  }
}

export const cardService = new CardService()
