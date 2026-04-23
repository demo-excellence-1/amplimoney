/**
 * Account Eligibility
 *
 * Rules governing whether a user can open new accounts and whether an
 * existing account can participate in money-movement operations.
 *
 * Business Rules:
 *   1. KYC must be VERIFIED before any money-movement operation.
 *   2. Business accounts require a VERIFIED KYC and an active personal
 *      account at AmpliMoney (currently enforced at the API layer only).
 *   3. Accounts with isActive=false reject all debit operations but still
 *      accept incoming credits (refunds, corrections).
 */

import { Account, User } from '@prisma/client'
import { KycStatus, AccountSubtype, AccountType } from '@/lib/enums'
import { AccountEligibility } from './types'

/**
 * Check whether a user can perform a money-movement action on an account.
 * Used as a precondition by TransferService and DepositService.
 */
export function checkAccountEligibility(
  user: User,
  account: Account
): AccountEligibility {
  if (!account.isActive) {
    return { isEligible: false, reason: 'ACCOUNT_INACTIVE' }
  }

  if (user.kycStatus !== KycStatus.VERIFIED) {
    return { isEligible: false, reason: 'KYC_NOT_VERIFIED' }
  }

  return { isEligible: true, reason: null }
}

/**
 * Business checking accounts have a stricter set of pre-conditions.
 * Right now we simply require VERIFIED KYC, but the hook is here for the
 * formal business onboarding flow (EIN verification, beneficial-owner
 * declaration) that a production system would add.
 */
export function canOpenBusinessAccount(user: User, kycStatus: KycStatus): AccountEligibility {
  if (kycStatus !== KycStatus.VERIFIED) {
    return { isEligible: false, reason: 'KYC_NOT_VERIFIED' }
  }
  return { isEligible: true, reason: null }
}

export function isCreditAccount(type: AccountType | string): boolean {
  return type === AccountType.CREDIT_CARD
}

export function isDepositAccount(type: AccountType | string): boolean {
  return type === AccountType.CHECKING || type === AccountType.SAVINGS
}

export function isBusinessAccount(subtype: AccountSubtype | string): boolean {
  return subtype === AccountSubtype.BUSINESS
}

/** Customer-facing message for an ineligibility reason. */
export function getIneligibilityMessage(
  reason: AccountEligibility['reason']
): string {
  switch (reason) {
    case 'ACCOUNT_INACTIVE': return 'This account is closed or frozen.'
    case 'KYC_NOT_VERIFIED': return 'Identity verification is required before making transfers.'
    case 'ACCOUNT_FROZEN':   return 'This account is temporarily frozen. Contact support.'
    case 'INVALID_ACCOUNT_TYPE': return 'This operation is not supported for this account type.'
    default: return 'Account is not eligible for this operation.'
  }
}
