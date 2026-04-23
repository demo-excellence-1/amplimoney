import { AccountType, AccountSubtype, KycStatus } from '@/lib/enums'

export interface AccountEligibility {
  isEligible: boolean
  reason: AccountIneligibilityReason | null
}

export type AccountIneligibilityReason =
  | 'ACCOUNT_INACTIVE'
  | 'KYC_NOT_VERIFIED'
  | 'ACCOUNT_FROZEN'
  | 'INVALID_ACCOUNT_TYPE'

export interface AccountOpenInput {
  type: AccountType
  subtype: AccountSubtype
  kycStatus: KycStatus
}
