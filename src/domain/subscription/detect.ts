/**
 * Subscription Detection
 *
 * LIMITATION_SUBSCRIPTION_HUB
 *
 * This file is the primary demo-seam for Productboard's codebase-analysis
 * agent. Right now it's a stub: the types exist, the function signatures
 * are defined, but no real clustering logic has been written. Calling
 * either function currently throws. SubscriptionService therefore has no
 * useful aggregation to surface, and `/app/subscriptions` falls back to
 * showing a raw list of transactions with a "Coming soon" banner.
 *
 * What the feedback says (from the synthetic feedback dataset of 300
 * notes — see docs/known-limitations.md):
 *
 *   - Nadine H., 34:  "A 'subscriptions' tab showing everything I'm
 *     recurring-paying, with cancel buttons, is my number one ask. Chase
 *     added it. You can do it better."
 *
 *   - Shayla D.:      "$280/month on subscriptions. Wants subscription
 *     radar — unified view, cancel inline, alert on price changes. 'If
 *     you built this I'd tell my whole friend group to switch.'"
 *
 *   - Kenji N.:       wants sub-account budgets derived from detected
 *     recurring charges.
 *
 *   - Free-trial catcher: "Revolut warns me before a free trial converts.
 *     You don't."
 *
 * What a complete implementation would do:
 *
 *   1. Scan Transaction rows per customer, grouped by a normalized
 *      merchantKey (lowercased, stripped of location codes & payment
 *      processor markers like "POS PURCHASE *").
 *   2. Identify recurring cadence when ≥2 charges within ±3 days of a
 *      monthly cycle, with amounts within ±2%.
 *   3. Upsert a Subscription row per (customerId, merchantKey).
 *   4. Record each transaction in Subscription.detectedFromTransactionId
 *      so the UI can link back.
 *   5. Compare the most recent detected amount to the prior amount;
 *      raise a PriceChangeEvent when they diverge by > some threshold.
 *   6. Estimate the nextChargeDate from median cadence.
 *   7. Flag subscriptions whose first charge looks like a trial ($0 or
 *      $1 preceded a "normal" charge ≥10 days later).
 *
 * Code surfaces the agent will need to touch for a complete spec:
 *
 *   - This file (detection logic).
 *   - services/SubscriptionService.ts (orchestration; currently throws
 *     NotImplementedError).
 *   - services/NotificationService.ts (wire price-change alerts into the
 *     existing NotificationService, using AlertPreference once Gap #2 ships).
 *   - app/api/subscriptions/route.ts (list endpoint).
 *   - app/api/subscriptions/[id]/cancel/route.ts (NEW — cancel flow).
 *   - app/app/subscriptions/page.tsx (real UI, replacing the placeholder).
 *   - prisma/schema.prisma — the model exists; no schema change needed.
 */

import { Transaction } from '@prisma/client'
import { DetectedSubscription, PriceChangeEvent } from './types'

/**
 * Scan a customer's transactions and return the recurring ones.
 *
 * NOT IMPLEMENTED — see file header for the full spec. This throws to
 * make it obvious where the gap is; callers guard via try/catch.
 */
export function detectRecurringCharges(
  _transactions: Transaction[]
): DetectedSubscription[] {
  throw new Error(
    'LIMITATION_SUBSCRIPTION_HUB: detectRecurringCharges is not yet implemented. ' +
    'See src/domain/subscription/detect.ts file header and ' +
    'docs/known-limitations.md#subscription-management-hub for the spec.'
  )
}

/**
 * Compare a just-detected subscription against its previously-persisted
 * amount and return a PriceChangeEvent if the price has shifted beyond
 * tolerance.
 *
 * NOT IMPLEMENTED.
 */
export function detectPriceChange(
  _detected: DetectedSubscription,
  _previousAmount: number | null
): PriceChangeEvent | null {
  throw new Error(
    'LIMITATION_SUBSCRIPTION_HUB: detectPriceChange is not yet implemented.'
  )
}

/** Simple merchant-name normalizer. Useful even without the detector:
 *  kept here so other code can start grouping by merchantKey today. */
export function normalizeMerchantName(name: string): string {
  return name
    .toLowerCase()
    .replace(/\b(pos purchase|debit card purchase|recurring payment|auto pay)\b/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .slice(0, 3)
    .join(' ')
}
