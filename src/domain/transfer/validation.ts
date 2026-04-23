/**
 * Transfer Validation
 *
 * Pure rules for whether a proposed transfer can be accepted. Called by
 * TransferService before any database writes.
 *
 * Business Rules:
 *   1. Amount must be > 0 and ≤ account balance for debit accounts.
 *   2. Credit-card source accounts may transfer up to the remaining credit
 *      limit (not implemented — treated as balance of 0 today).
 *   3. Daily limit per rail (see domain/transfer/limits.ts).
 *   4. Self-transfer not allowed on external rails (Zelle/ACH/WIRE).
 *   5. Zelle recipient must have a validated handle.
 *
 * KNOWN LIMITATION (adjacent to LIMITATION_SUBSCRIPTION_HUB):
 *   Zelle transfers today show only the handle the user typed. There is no
 *   recipient-name confirmation step before submit — a well-known UX gap
 *   called out repeatedly in the feedback dataset (see Alina K.'s ticket).
 *   Addressing it would live in this file plus the API route.
 */

import { Account } from '@prisma/client'
import { TransferRail } from '@/lib/enums'
import { TransferInput, TransferValidation, TransferValidationError } from './types'
import { TRANSFER_DAILY_LIMITS } from '@/lib/constants'

export function validateTransfer(
  input: TransferInput,
  fromAccount: Account,
  usedTodayOnRail: number
): TransferValidation {
  const errors: TransferValidationError[] = []

  if (!input.amount || input.amount <= 0) {
    errors.push({ code: 'AMOUNT_INVALID', message: 'Transfer amount must be greater than zero.' })
  }

  if (input.amount > fromAccount.balance) {
    errors.push({
      code: 'INSUFFICIENT_FUNDS',
      message: `Not enough funds in ${fromAccount.nickname ?? 'this account'} to cover this transfer.`,
    })
  }

  const limit = TRANSFER_DAILY_LIMITS[input.rail]
  if (usedTodayOnRail + input.amount > limit) {
    errors.push({
      code: 'EXCEEDS_DAILY_LIMIT',
      message: `This would exceed your daily ${input.rail} limit of $${limit.toLocaleString()}.`,
    })
  }

  if (input.rail !== TransferRail.INTERNAL) {
    if (input.toAccountId && input.toAccountId === input.fromAccountId) {
      errors.push({
        code: 'SELF_TRANSFER_NOT_ALLOWED',
        message: 'External rails cannot be used for self-transfers. Use an internal transfer instead.',
      })
    }
    if (input.rail === TransferRail.ZELLE && !input.externalPayeeId) {
      errors.push({
        code: 'RECIPIENT_INVALID',
        message: 'A saved Zelle recipient is required.',
      })
    }
  } else {
    if (!input.toAccountId) {
      errors.push({
        code: 'RECIPIENT_INVALID',
        message: 'Destination account is required for internal transfers.',
      })
    }
  }

  return { isValid: errors.length === 0, errors }
}
