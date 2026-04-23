import { describe, it, expect } from 'vitest'
import { validateTransfer } from '../transfer/validation'
import { computeDailyLimitUsage } from '../transfer/limits'
import { TransferRail } from '@/lib/enums'
import { TRANSFER_DAILY_LIMITS } from '@/lib/constants'

const account = {
  id: 'acct_1',
  customerId: 'u1',
  type: 'CHECKING',
  subtype: 'PERSONAL',
  nickname: 'Main',
  last4: '1234',
  balance: 1000,
  interestRateBps: 0,
  isActive: true,
  openedAt: new Date(),
  updatedAt: new Date(),
}

describe('validateTransfer', () => {
  it('rejects non-positive amounts', () => {
    const r = validateTransfer(
      { fromAccountId: 'acct_1', toAccountId: 'acct_2', amount: 0, rail: TransferRail.INTERNAL },
      account,
      0,
    )
    expect(r.isValid).toBe(false)
    expect(r.errors.some((e) => e.code === 'AMOUNT_INVALID')).toBe(true)
  })

  it('rejects insufficient funds', () => {
    const r = validateTransfer(
      { fromAccountId: 'acct_1', toAccountId: 'acct_2', amount: 9999, rail: TransferRail.INTERNAL },
      account,
      0,
    )
    expect(r.errors.some((e) => e.code === 'INSUFFICIENT_FUNDS')).toBe(true)
  })

  it('rejects when daily Zelle limit is exceeded', () => {
    const already = TRANSFER_DAILY_LIMITS.ZELLE - 100
    const r = validateTransfer(
      { fromAccountId: 'acct_1', externalPayeeId: 'p', amount: 200, rail: TransferRail.ZELLE },
      account,
      already,
    )
    expect(r.errors.some((e) => e.code === 'EXCEEDS_DAILY_LIMIT')).toBe(true)
  })

  it('requires a Zelle payee', () => {
    const r = validateTransfer(
      { fromAccountId: 'acct_1', amount: 50, rail: TransferRail.ZELLE },
      account,
      0,
    )
    expect(r.errors.some((e) => e.code === 'RECIPIENT_INVALID')).toBe(true)
  })

  it('accepts a valid internal transfer', () => {
    const r = validateTransfer(
      { fromAccountId: 'acct_1', toAccountId: 'acct_2', amount: 50, rail: TransferRail.INTERNAL },
      account,
      0,
    )
    expect(r.isValid).toBe(true)
  })
})

describe('computeDailyLimitUsage', () => {
  it('computes remaining usage correctly', () => {
    const u = computeDailyLimitUsage(TransferRail.ACH, 1_000)
    expect(u.dailyLimit).toBe(TRANSFER_DAILY_LIMITS.ACH)
    expect(u.remainingToday).toBe(TRANSFER_DAILY_LIMITS.ACH - 1_000)
  })
})
