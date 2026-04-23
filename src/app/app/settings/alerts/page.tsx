/**
 * Alert Preferences — Gap #2 surface.
 *
 * LIMITATION_GRANULAR_ALERTS.
 *
 * The page renders a placeholder form showing what the rule builder would
 * eventually let a user configure. No inputs persist — AlertPreference
 * rows are not written, and the NotificationService ignores this table
 * entirely. Only the global threshold ($500) is honored today.
 */

import Link from 'next/link'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { notificationService } from '@/services/NotificationService'
import { ArrowLeft, AlertTriangle } from 'lucide-react'
import { GLOBAL_ALERT_THRESHOLD_USD } from '@/lib/constants'

export default async function AlertsPreferencesPage() {
  const userId = cookies().get('x-user-id')?.value
  if (!userId) redirect('/login')
  const summary = await notificationService.describeCurrentAlertingForUser(userId)

  return (
    <>
      <Link href="/app/settings" className="text-secondary text-sm flex items-center gap-2 mb-4">
        <ArrowLeft size={14} /> Back to settings
      </Link>

      <div className="page-header">
        <h1 className="page-title">Alert preferences</h1>
        <p className="page-subtitle">Control how you're notified about activity.</p>
      </div>

      <div className="limitation-banner">
        <AlertTriangle size={18} className="limitation-banner-icon" />
        <div>
          <div className="limitation-banner-title">
            Custom rules aren't supported yet
            <span className="limitation-banner-marker">LIMITATION_GRANULAR_ALERTS</span>
          </div>
          <div className="limitation-banner-body">
            Today the app uses a single global threshold of <strong>${GLOBAL_ALERT_THRESHOLD_USD}</strong>.
            Per-account and per-merchant-category rules — plus quiet hours and per-channel
            routing — are in design. Andre Beltran's support ticket puts it bluntly: "I accept
            the risk. Stop protecting me from myself." The evaluator in <code>src/domain/alert/rules.ts</code>
            currently throws for everything other than the global threshold check.
          </div>
          <div className="text-xs text-muted mt-2"><strong>Current state:</strong> {summary}</div>
        </div>
      </div>

      <div className="card card-body-lg">
        <h3 className="font-semibold mb-4">Rule builder (preview — not persisted)</h3>
        <div className="form-row">
          <label className="form-label">Rule type</label>
          <select className="form-select" disabled>
            <option>Amount threshold</option>
            <option>Merchant category filter</option>
            <option>Low balance</option>
            <option>Rate change</option>
          </select>
        </div>
        <div className="form-row">
          <label className="form-label">Account</label>
          <select className="form-select" disabled>
            <option>All accounts</option>
            <option>Everyday Checking</option>
            <option>AmpliCard Rewards</option>
          </select>
        </div>
        <div className="form-row">
          <label className="form-label">Condition (JSON)</label>
          <textarea className="form-textarea" rows={3} disabled defaultValue='{"minAmount": 500, "direction": "DEBIT"}' />
        </div>
        <div className="form-row">
          <label className="form-label">Channels</label>
          <div className="flex gap-3 text-sm">
            <label><input type="checkbox" disabled /> In-app</label>
            <label><input type="checkbox" disabled /> Push</label>
            <label><input type="checkbox" disabled /> SMS</label>
            <label><input type="checkbox" disabled /> Email</label>
          </div>
        </div>
        <div className="form-row">
          <label className="form-label">Quiet hours</label>
          <input className="form-input" placeholder="22:00-07:00" disabled />
        </div>
        <button className="btn btn-primary w-full" disabled>Save rule (not implemented)</button>
      </div>
    </>
  )
}
