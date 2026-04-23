/**
 * Notification Service
 *
 * Gap #2 surface — LIMITATION_GRANULAR_ALERTS.
 *
 * Today this service fires alerts on a single hard-coded global
 * threshold (GLOBAL_ALERT_THRESHOLD_USD = $500). That matches nobody's
 * actual preferences:
 *
 *   - Andre Beltran (contractor, $3–5k tool runs) is alerted constantly
 *     and wants a HIGHER threshold.
 *   - Dante R. wants merchant-category filters ("alert me on gas-station
 *     purchases, skip Amazon").
 *   - Rate-change events cannot be configured for alert at all.
 *
 * A complete implementation would walk a customer's AlertPreference rows
 * via domain/alert/rules.ts → evaluateUserRules(), dispatch through the
 * configured channels, and honor quiet hours. See that file's header for
 * the full spec.
 */

import { prisma } from '@/lib/db'
import { evaluateGlobalThreshold } from '@/domain/alert/rules'
import { GLOBAL_ALERT_THRESHOLD_USD } from '@/lib/constants'

export class NotificationService {
  /**
   * Decide whether to surface an alert to the user and via which channels.
   * Today this only consults the global threshold. AlertPreference rules
   * are ignored.
   */
  async evaluateForTransaction(transactionId: string) {
    const tx = await prisma.transaction.findUnique({ where: { id: transactionId } })
    if (!tx) return { shouldAlert: false, channels: [] as string[] }

    const result = evaluateGlobalThreshold({
      transactionAmount: tx.amount,
      accountId: tx.accountId,
      mcc: tx.mcc,
      globalThresholdUsd: GLOBAL_ALERT_THRESHOLD_USD,
    })

    return { shouldAlert: result.shouldAlert, channels: result.channels.map(String) }
  }

  /** For the UI: "how does this user currently get alerts today?" */
  async describeCurrentAlertingForUser(userId: string): Promise<string> {
    const prefs = await prisma.alertPreference.findMany({ where: { userId } })
    if (prefs.length === 0) {
      return `Using global alert threshold ($${GLOBAL_ALERT_THRESHOLD_USD}). ` +
        `Custom rules aren't supported yet (see LIMITATION_GRANULAR_ALERTS).`
    }
    return `${prefs.length} custom rule(s) stored, but the evaluator is not yet wired up.`
  }
}

export const notificationService = new NotificationService()
