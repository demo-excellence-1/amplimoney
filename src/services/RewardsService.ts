/**
 * Rewards Service
 *
 * Read-side + redemption orchestration for the AmpliCard points program.
 * The on-earn path lives inside TransferService/CardService flows in a real
 * system; we keep it simple here.
 */

import { prisma } from '@/lib/db'
import { RewardsActivityType, RewardsRedemptionType } from '@/lib/enums'
import { quoteRedemption, canRedeem, MIN_REDEMPTION_POINTS } from '@/domain/rewards/redemption'

export class RewardsService {
  async getAccount(customerId: string) {
    return prisma.rewardsAccount.findUnique({
      where: { customerId },
      include: {
        activity: { orderBy: { occurredAt: 'desc' }, take: 25 },
      },
    })
  }

  async redeem(
    customerId: string,
    type: RewardsRedemptionType,
    points: number,
  ): Promise<{ success: boolean; dollarValue?: number; error?: string }> {
    const account = await prisma.rewardsAccount.findUnique({ where: { customerId } })
    if (!account) return { success: false, error: 'No rewards account.' }

    if (!canRedeem(account.pointsBalance, points)) {
      return {
        success: false,
        error: `Minimum redemption is ${MIN_REDEMPTION_POINTS.toLocaleString()} points and cannot exceed your balance.`,
      }
    }

    const quote = quoteRedemption(type, points)

    await prisma.$transaction(async (tx) => {
      await tx.rewardsAccount.update({
        where: { id: account.id },
        data: { pointsBalance: { decrement: points } },
      })
      await tx.rewardsActivity.create({
        data: {
          rewardsAccountId: account.id,
          type: RewardsActivityType.REDEEMED,
          points: -points,
          description: `Redeemed for ${type.replace('_', ' ').toLowerCase()} ($${quote.dollarValue})`,
        },
      })
    })

    return { success: true, dollarValue: quote.dollarValue }
  }
}

export const rewardsService = new RewardsService()
