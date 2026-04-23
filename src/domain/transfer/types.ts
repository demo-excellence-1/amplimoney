import { TransferRail } from '@/lib/enums'

export interface TransferValidation {
  isValid: boolean
  errors: TransferValidationError[]
}

export interface TransferValidationError {
  code: TransferErrorCode
  message: string
}

export type TransferErrorCode =
  | 'INSUFFICIENT_FUNDS'
  | 'AMOUNT_INVALID'
  | 'EXCEEDS_DAILY_LIMIT'
  | 'ACCOUNT_INELIGIBLE'
  | 'RECIPIENT_INVALID'
  | 'SELF_TRANSFER_NOT_ALLOWED'
  | 'RAIL_NOT_SUPPORTED'

export interface TransferInput {
  fromAccountId: string
  toAccountId?: string
  externalPayeeId?: string
  amount: number
  rail: TransferRail
  memo?: string
  scheduledFor?: Date
}

export interface DailyLimitUsage {
  rail: TransferRail
  usedToday: number
  remainingToday: number
  dailyLimit: number
}
