import { DepositStatus } from '@/lib/enums'

export interface DepositValidation {
  isValid: boolean
  errors: DepositValidationError[]
}

export interface DepositValidationError {
  code: DepositErrorCode
  message: string
}

export type DepositErrorCode =
  | 'AMOUNT_INVALID'
  | 'EXCEEDS_DAILY_LIMIT'
  | 'DUPLICATE_CHECK'
  | 'MISSING_IMAGE'
  | 'IMAGE_QUALITY_INSUFFICIENT'

export interface DepositSubmissionInput {
  accountId: string
  amount: number
  frontImageUrl?: string
  backImageUrl?: string
}
