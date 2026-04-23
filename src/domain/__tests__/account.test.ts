import { describe, it, expect } from 'vitest'
import {
  checkAccountEligibility,
  canOpenBusinessAccount,
  isCreditAccount,
  isDepositAccount,
} from '../account/eligibility'
import { KycStatus, AccountType, UserRole } from '@/lib/enums'

const baseUser = {
  id: 'u1',
  email: 'x@y.com',
  name: 'Test User',
  phone: null,
  role: UserRole.CUSTOMER,
  kycStatus: KycStatus.VERIFIED,
  createdAt: new Date(),
  updatedAt: new Date(),
}

const baseAccount = {
  id: 'a1',
  customerId: 'u1',
  type: AccountType.CHECKING,
  subtype: 'PERSONAL',
  nickname: 'Main',
  last4: '1234',
  balance: 100,
  interestRateBps: 0,
  isActive: true,
  openedAt: new Date(),
  updatedAt: new Date(),
}

describe('checkAccountEligibility', () => {
  it('allows verified users with active accounts', () => {
    expect(checkAccountEligibility(baseUser, baseAccount).isEligible).toBe(true)
  })

  it('rejects inactive accounts', () => {
    const result = checkAccountEligibility(baseUser, { ...baseAccount, isActive: false })
    expect(result.isEligible).toBe(false)
    expect(result.reason).toBe('ACCOUNT_INACTIVE')
  })

  it('rejects users with unverified KYC', () => {
    const result = checkAccountEligibility({ ...baseUser, kycStatus: KycStatus.PENDING }, baseAccount)
    expect(result.isEligible).toBe(false)
    expect(result.reason).toBe('KYC_NOT_VERIFIED')
  })
})

describe('canOpenBusinessAccount', () => {
  it('requires verified KYC', () => {
    expect(canOpenBusinessAccount(baseUser, KycStatus.PENDING).isEligible).toBe(false)
    expect(canOpenBusinessAccount(baseUser, KycStatus.VERIFIED).isEligible).toBe(true)
  })
})

describe('account type predicates', () => {
  it('classifies credit and deposit accounts', () => {
    expect(isCreditAccount(AccountType.CREDIT_CARD)).toBe(true)
    expect(isDepositAccount(AccountType.CHECKING)).toBe(true)
    expect(isDepositAccount(AccountType.SAVINGS)).toBe(true)
    expect(isDepositAccount(AccountType.CREDIT_CARD)).toBe(false)
  })
})
