/**
 * Alert Rule Evaluation
 *
 * LIMITATION_GRANULAR_ALERTS
 *
 * This is the secondary demo-seam. Today the alert system fires on a
 * single hard-coded global threshold (see GLOBAL_ALERT_THRESHOLD_USD in
 * constants.ts). The AlertPreference model exists in the schema, but no
 * code reads from it — users cannot actually configure anything.
 *
 * What the feedback says (from the synthetic feedback dataset):
 *
 *   - Dante R.:  "Alert control wanted — granular thresholds per account,
 *     merchant category filters."
 *
 *   - Andre B.:  "Contractor. I buy lumber at Home Depot, pay subs via
 *     Zelle, occasionally make a $3–5k tool purchase. My card gets locked
 *     ~2x/month. I'd pay for a power-user mode with a higher sensitivity
 *     threshold. I accept the risk. Stop protecting me from myself."
 *
 *   - Rate-reduction notice:  users want 30-day advance notice + a
 *     prominent banner when AmpliMoney cuts APY, not a silent change.
 *
 *   - Apple Watch:  users want to approve alerts from the watch without
 *     picking up the phone.
 *
 * What a complete implementation would do:
 *
 *   1. Parse AlertPreference.conditionJson into concrete predicates per
 *      ruleType:
 *        AMOUNT_THRESHOLD   → {accountId?, minAmount, direction?}
 *        MERCHANT_CATEGORY  → {mccList, action: INCLUDE|EXCLUDE}
 *        RATE_CHANGE        → {accountId, minPercentChange}
 *        LOW_BALANCE        → {accountId, threshold}
 *   2. Evaluate all a user's rules against each posted transaction AND
 *      against rate-change events surfaced by a scheduled job.
 *   3. Dispatch via NotificationService using the AlertChannel list
 *      (IN_APP always available; PUSH via FCM/APNs; SMS via Twilio; EMAIL
 *      via SES) while respecting quiet hours.
 *   4. Provide a "dry run" endpoint so the UI can preview how many of
 *      this month's transactions would have matched.
 *
 * Code surfaces the agent will need to touch:
 *
 *   - This file (evaluateAlertRules).
 *   - services/NotificationService.ts (dispatch; currently only wires
 *     the global threshold).
 *   - app/api/alerts/preferences/route.ts (CRUD endpoints — stubbed).
 *   - app/app/settings/alerts/page.tsx (rule builder — placeholder form).
 *   - prisma/schema.prisma (AlertPreference exists; no change needed).
 */

import { AlertRuleType, AlertChannel } from '@/lib/enums'
import {
  AlertEvaluationInput,
  AlertEvaluationResult,
  AlertRuleCondition,
} from './types'

/**
 * Evaluate an incoming event against the global alert threshold only.
 *
 * Per-user AlertPreference rules are NOT evaluated here (see file header).
 */
export function evaluateGlobalThreshold(input: AlertEvaluationInput): AlertEvaluationResult {
  const amountAbs = Math.abs(input.transactionAmount)
  if (amountAbs >= input.globalThresholdUsd) {
    return {
      shouldAlert: true,
      reason: AlertRuleType.AMOUNT_THRESHOLD,
      channels: [AlertChannel.IN_APP, AlertChannel.PUSH],
    }
  }
  return { shouldAlert: false, reason: null, channels: [] }
}

/**
 * Evaluate per-user AlertPreference rules.
 *
 * NOT IMPLEMENTED — LIMITATION_GRANULAR_ALERTS. Callers of
 * NotificationService currently bypass this and use evaluateGlobalThreshold
 * instead. See file header for the full spec.
 */
export function evaluateUserRules(
  _rules: AlertRuleCondition[],
  _input: AlertEvaluationInput
): AlertEvaluationResult {
  throw new Error(
    'LIMITATION_GRANULAR_ALERTS: evaluateUserRules is not yet implemented. ' +
    'See src/domain/alert/rules.ts file header and ' +
    'docs/known-limitations.md#granular-alert-controls for the spec.'
  )
}

/** Parse an AlertPreference.conditionJson into a typed object.
 *  Intentionally loose — a real implementation would validate with zod. */
export function parseCondition(conditionJson: string): unknown {
  try {
    return JSON.parse(conditionJson)
  } catch {
    return null
  }
}
