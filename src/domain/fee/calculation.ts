/**
 * Fee Calculation
 *
 * Computes the fees attached to various banking operations. This file is
 * the single source of truth for dollar amounts — edit constants.ts to
 * re-tune, not this file.
 */

import { TransferRail } from '@/lib/enums'
import { FeeBreakdown } from './types'
import {
  OUT_OF_NETWORK_ATM_FEE,
  WIRE_FEE_DOMESTIC,
  WIRE_FEE_INTERNATIONAL,
  OVERDRAFT_FEE,
  FOREIGN_TRANSACTION_FEE_PERCENTAGE,
} from '@/lib/constants'

/** Transfer fee schedule per rail. Internal and Zelle are free; wires and
 *  ACH have a flat fee. */
export function calculateTransferFee(rail: TransferRail, amount: number, isInternational = false): number {
  switch (rail) {
    case TransferRail.INTERNAL: return 0
    case TransferRail.ZELLE:    return 0
    case TransferRail.ACH:      return 0
    case TransferRail.WIRE:     return isInternational ? WIRE_FEE_INTERNATIONAL : WIRE_FEE_DOMESTIC
    default:                    return 0
  }
}

/** ATM withdrawal fee for out-of-network ATMs. */
export function calculateAtmFee(isOutOfNetwork: boolean): number {
  return isOutOfNetwork ? OUT_OF_NETWORK_ATM_FEE : 0
}

/** Overdraft fee when a debit attempts to post against insufficient funds. */
export function calculateOverdraftFee(projectedBalance: number): number {
  return projectedBalance < 0 ? OVERDRAFT_FEE : 0
}

/** Foreign-currency purchase fee on credit cards. */
export function calculateForeignTransactionFee(amountUsd: number): number {
  return Math.round(amountUsd * FOREIGN_TRANSACTION_FEE_PERCENTAGE * 100) / 100
}

/** Build a displayable fee breakdown for the UI. */
export function buildFeeBreakdown(
  baseAmount: number,
  fees: Array<{ label: string; amount: number }>
): FeeBreakdown {
  const totalFees = fees.reduce((sum, f) => sum + f.amount, 0)
  return {
    baseAmount,
    fees,
    totalFees,
    totalWithFees: baseAmount + totalFees,
  }
}
