/**
 * Subscriptions endpoint — Gap #1 stub.
 *
 * LIMITATION_SUBSCRIPTION_HUB: this endpoint returns the empty array of
 * PERSISTED subscriptions (no detector runs, no rows exist) plus the raw
 * recurring-merchant substrate so a client can see what aggregation is
 * supposed to happen. A full implementation would instead return detected
 * subscriptions with cadence, nextChargeDate, and a cancel action URL.
 */

import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { subscriptionService } from '@/services/SubscriptionService'

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth(request.headers)
    const persisted = await subscriptionService.listPersisted(user.id)
    const substrate = await subscriptionService.listRecurringTransactionSubstrate(user.id)
    return NextResponse.json({
      persisted,
      substrate,
      limitation: 'LIMITATION_SUBSCRIPTION_HUB',
      note: 'Detector not implemented. See src/domain/subscription/detect.ts and docs/known-limitations.md#subscription-management-hub.',
    })
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 401 })
  }
}
