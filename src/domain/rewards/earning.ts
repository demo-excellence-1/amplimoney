/**
 * Rewards Earning
 *
 * Calculates points earned on AmpliCard purchases.
 *
 * Business Rules:
 *   1. Base earn: 1 point / $1 on all AmpliCard credit purchases.
 *   2. "Points on rent" bonus: 3x on MCC 6513 (real estate agents / rent
 *      collection). This is AmpliMoney's public USP.
 *   3. No earn on fees, cash advances, or rewards redemptions.
 *   4. Returns reverse their original earn.
 */

import { PointsEarnResult, TierThreshold } from './types'
import { RewardsTier } from '@/lib/enums'
import {
  REWARDS_BASE_EARN_PER_DOLLAR,
  REWARDS_RENT_MULTIPLIER,
} from '@/lib/constants'

/** Tier thresholds by lifetime earned points. */
export const TIER_THRESHOLDS: TierThreshold[] = [
  { tier: RewardsTier.BRONZE,   minLifetimeEarned: 0 },
  { tier: RewardsTier.SILVER,   minLifetimeEarned: 25_000 },
  { tier: RewardsTier.GOLD,     minLifetimeEarned: 100_000 },
  { tier: RewardsTier.PLATINUM, minLifetimeEarned: 500_000 },
]

/** Which MCCs qualify for category bonuses. */
const RENT_MCCS = new Set(['6513'])
const EXCLUDED_FROM_EARN_MCCS = new Set(['6010', '6011']) // cash advance, ATM

export function calculatePointsEarned(
  amountUsd: number,
  mcc: string | null
): PointsEarnResult {
  if (amountUsd <= 0 || (mcc && EXCLUDED_FROM_EARN_MCCS.has(mcc))) {
    return { basePoints: 0, bonusPoints: 0, totalPoints: 0 }
  }

  const base = Math.floor(amountUsd * REWARDS_BASE_EARN_PER_DOLLAR)

  if (mcc && RENT_MCCS.has(mcc)) {
    const bonus = base * (REWARDS_RENT_MULTIPLIER - 1)
    return {
      basePoints: base,
      bonusPoints: bonus,
      totalPoints: base + bonus,
      multiplierReason: 'Rent payment — 3× points',
    }
  }

  return { basePoints: base, bonusPoints: 0, totalPoints: base }
}

/** Determine a rewards tier from lifetime earned points. */
export function tierForLifetimeEarned(lifetimeEarned: number): RewardsTier {
  let current: RewardsTier = RewardsTier.BRONZE
  for (const threshold of TIER_THRESHOLDS) {
    if (lifetimeEarned >= threshold.minLifetimeEarned) current = threshold.tier
  }
  return current
}
