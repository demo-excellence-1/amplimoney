/**
 * Rewards Redemption
 *
 * Converts points to dollar value at the applicable redemption rate.
 *
 * Redemption Types & Rates:
 *   TRAVEL            1 point = $0.0125 (25% bonus)
 *   RENT_CREDIT       1 point = $0.0100 (par)
 *   STATEMENT_CREDIT  1 point = $0.0100 (par)
 *   GIFT_CARD         1 point = $0.0100 (par)
 */

import { RewardsRedemptionType } from '@/lib/enums'
import { RedemptionQuote } from './types'
import {
  REWARDS_TRAVEL_REDEMPTION_RATE,
  REWARDS_STATEMENT_REDEMPTION_RATE,
} from '@/lib/constants'

export function quoteRedemption(
  type: RewardsRedemptionType,
  pointsRequested: number
): RedemptionQuote {
  const rate = rateFor(type)
  const dollarValue = Math.round(pointsRequested * rate * 100) / 100
  return { type, pointsRequested, dollarValue, rate }
}

function rateFor(type: RewardsRedemptionType): number {
  switch (type) {
    case RewardsRedemptionType.TRAVEL: return REWARDS_TRAVEL_REDEMPTION_RATE
    case RewardsRedemptionType.RENT_CREDIT:
    case RewardsRedemptionType.STATEMENT_CREDIT:
    case RewardsRedemptionType.GIFT_CARD:
    default:
      return REWARDS_STATEMENT_REDEMPTION_RATE
  }
}

/** Minimum points required to redeem. */
export const MIN_REDEMPTION_POINTS = 2500

export function canRedeem(points: number, requested: number): boolean {
  return requested >= MIN_REDEMPTION_POINTS && requested <= points
}
