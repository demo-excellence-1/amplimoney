import { describe, it, expect } from 'vitest'
import { calculatePointsEarned, tierForLifetimeEarned } from '../rewards/earning'
import { quoteRedemption, canRedeem, MIN_REDEMPTION_POINTS } from '../rewards/redemption'
import { RewardsTier, RewardsRedemptionType } from '@/lib/enums'

describe('calculatePointsEarned', () => {
  it('earns 1 point per dollar on a regular purchase', () => {
    const r = calculatePointsEarned(42.5, '5411')
    expect(r.basePoints).toBe(42)
    expect(r.bonusPoints).toBe(0)
  })

  it('applies the 3× rent multiplier for MCC 6513', () => {
    const r = calculatePointsEarned(2000, '6513')
    expect(r.basePoints).toBe(2000)
    expect(r.bonusPoints).toBe(4000)
    expect(r.totalPoints).toBe(6000)
    expect(r.multiplierReason).toMatch(/rent/i)
  })

  it('earns nothing on excluded MCCs', () => {
    const r = calculatePointsEarned(100, '6010')
    expect(r.totalPoints).toBe(0)
  })
})

describe('tierForLifetimeEarned', () => {
  it('maps lifetime earned to the correct tier', () => {
    expect(tierForLifetimeEarned(0)).toBe(RewardsTier.BRONZE)
    expect(tierForLifetimeEarned(30_000)).toBe(RewardsTier.SILVER)
    expect(tierForLifetimeEarned(200_000)).toBe(RewardsTier.GOLD)
    expect(tierForLifetimeEarned(600_000)).toBe(RewardsTier.PLATINUM)
  })
})

describe('quoteRedemption', () => {
  it('values travel at 1.25×', () => {
    const q = quoteRedemption(RewardsRedemptionType.TRAVEL, 10_000)
    expect(q.dollarValue).toBeCloseTo(125.0)
  })

  it('values rent credit at par', () => {
    const q = quoteRedemption(RewardsRedemptionType.RENT_CREDIT, 10_000)
    expect(q.dollarValue).toBeCloseTo(100.0)
  })
})

describe('canRedeem', () => {
  it('enforces the min-redemption floor', () => {
    expect(canRedeem(5_000, MIN_REDEMPTION_POINTS - 1)).toBe(false)
    expect(canRedeem(5_000, MIN_REDEMPTION_POINTS)).toBe(true)
    expect(canRedeem(1_000, MIN_REDEMPTION_POINTS)).toBe(false)
  })
})
