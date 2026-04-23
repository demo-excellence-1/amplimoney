import { RewardsTier, RewardsRedemptionType } from '@/lib/enums'

export interface PointsEarnResult {
  basePoints: number
  bonusPoints: number
  totalPoints: number
  multiplierReason?: string
}

export interface RedemptionQuote {
  type: RewardsRedemptionType
  pointsRequested: number
  dollarValue: number
  rate: number
}

export interface TierThreshold {
  tier: RewardsTier
  minLifetimeEarned: number
}
