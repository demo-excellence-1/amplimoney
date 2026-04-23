/**
 * Subscription Hub — Gap #1 surface.
 *
 * LIMITATION_SUBSCRIPTION_HUB.
 *
 * This page is the clearest seam in the codebase. What renders today:
 *
 *   1. A "Coming soon" limitation banner that references the marker.
 *
 *   2. A raw list of merchants that SubscriptionService groups naively
 *      from the Transaction table (no normalization, no cadence detection,
 *      no price-change alerts, no cancel button). That list is what the
 *      real Subscription Hub is supposed to aggregate and act on.
 *
 *   3. A customer quote from Nadine Harper's support ticket — so the
 *      codebase-analysis agent has a visible pointer to why this matters.
 *
 * See src/domain/subscription/detect.ts for the full spec.
 */

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { subscriptionService } from '@/services/SubscriptionService'
import { EmptyState } from '@/components/ui'
import { AlertTriangle, RefreshCw } from 'lucide-react'

export default async function SubscriptionsPage() {
  const userId = cookies().get('x-user-id')?.value
  if (!userId) redirect('/login')
  const persisted = await subscriptionService.listPersisted(userId)
  const substrate = await subscriptionService.listRecurringTransactionSubstrate(userId)

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Subscriptions</h1>
        <p className="page-subtitle">Everything you pay on a recurring basis — in one place.</p>
      </div>

      <div className="limitation-banner">
        <AlertTriangle size={18} className="limitation-banner-icon" />
        <div>
          <div className="limitation-banner-title">
            This feature is under construction
            <span className="limitation-banner-marker">LIMITATION_SUBSCRIPTION_HUB</span>
          </div>
          <div className="limitation-banner-body">
            <strong>Nadine Harper said it best:</strong> "A Subscriptions tab showing everything
            I'm recurring-paying, with cancel buttons, is my number one ask. Chase added it.
            You can do it better." We're showing a raw list of repeated merchants below. The real
            Subscription Hub (normalized merchants, price-change alerts, inline cancel) is on the
            roadmap. The detection logic lives in <code>src/domain/subscription/detect.ts</code>
            and currently throws.
          </div>
        </div>
      </div>

      {persisted.length === 0 && (
        <div className="card card-body-lg mb-6">
          <div className="flex items-center gap-3">
            <RefreshCw size={18} className="text-muted" />
            <div>
              <div className="font-semibold">No detected subscriptions yet</div>
              <div className="text-sm text-secondary">
                The detector that would populate this view is not yet implemented. The rows below
                are a best-effort substrate drawn from raw transaction history.
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="section">
        <h2 className="section-title mb-4">Raw recurring-merchant substrate</h2>
        {substrate.length === 0 ? (
          <EmptyState title="Nothing to show" text="No repeated merchants found in your recent transactions." />
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Merchant</th>
                  <th>Times seen</th>
                  <th>Last amount</th>
                  <th>Last seen</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {substrate.map((s) => (
                  <tr key={s.merchantName}>
                    <td className="font-semibold">{s.merchantName}</td>
                    <td>{s.count}</td>
                    <td>${Math.abs(s.lastAmount).toFixed(2)}</td>
                    <td className="text-sm text-secondary">{s.lastSeen.toLocaleDateString()}</td>
                    <td className="text-right">
                      <button className="btn btn-secondary btn-sm" disabled>Cancel (coming soon)</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  )
}
