/**
 * Daily Transfer Limits
 *
 * Pure helpers for computing and formatting daily transfer-rail usage.
 * Real-world banks adjust limits based on account age and risk score —
 * here we keep it static (see constants.ts).
 */

import { TransferRail } from '@/lib/enums'
import { DailyLimitUsage } from './types'
import { TRANSFER_DAILY_LIMITS } from '@/lib/constants'

/** Compute remaining limit for a rail given the total used today. */
export function computeDailyLimitUsage(rail: TransferRail, usedToday: number): DailyLimitUsage {
  const dailyLimit = TRANSFER_DAILY_LIMITS[rail]
  const remainingToday = Math.max(0, dailyLimit - usedToday)
  return { rail, usedToday, remainingToday, dailyLimit }
}

/** For the UI: "$1,250 of $3,500 used today" */
export function formatDailyLimitUsage(usage: DailyLimitUsage): string {
  return `$${usage.usedToday.toLocaleString()} of $${usage.dailyLimit.toLocaleString()} used today`
}
