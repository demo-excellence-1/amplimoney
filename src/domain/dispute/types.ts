import { DisputeReason } from '@/lib/enums'

export interface DisputeEligibility {
  isEligible: boolean
  reason: DisputeIneligibilityReason | null
  maxAmount: number
}

export type DisputeIneligibilityReason =
  | 'TRANSACTION_NOT_POSTED'
  | 'DISPUTE_WINDOW_EXPIRED'
  | 'ALREADY_DISPUTED'
  | 'AMOUNT_EXCEEDS_TRANSACTION'

export interface DisputeAssignment {
  agentId: string | null
  priority: 'LOW' | 'MEDIUM' | 'HIGH'
  reason: DisputeReason
}
