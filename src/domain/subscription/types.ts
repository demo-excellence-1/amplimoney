import { SubscriptionFrequency } from '@/lib/enums'

export interface DetectedSubscription {
  merchantName: string
  merchantKey: string
  amount: number
  frequency: SubscriptionFrequency
  nextChargeDate: Date | null
  confidence: number // 0..1
  samples: string[]  // transaction IDs the detector grouped
}

export interface PriceChangeEvent {
  subscriptionId: string
  previousAmount: number
  newAmount: number
  detectedAt: Date
}
