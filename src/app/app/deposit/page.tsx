/**
 * Mobile Check Deposit — Gap #3 surface.
 *
 * LIMITATION_DEPOSIT_IMAGE_QUALITY: this page accepts a check amount and
 * two file placeholders, then submits. The DepositService will synthetically
 * reject 20% of submissions with "Image quality insufficient" — no real
 * image analysis happens. A stuck/rejected deposit has no retry UX and
 * no auto-escalation to a support ticket.
 */

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { accountService } from '@/services/AccountService'
import { depositService } from '@/services/DepositService'
import { StatusBadge, EmptyState } from '@/components/ui'
import { AlertTriangle, Camera } from 'lucide-react'

export default async function DepositPage() {
  const userId = cookies().get('x-user-id')?.value
  if (!userId) redirect('/login')
  const accounts = await accountService.listForCustomer(userId)
  const depositAccounts = accounts.filter((a) => a.type !== 'CREDIT_CARD')

  const recentDeposits = depositAccounts.length > 0
    ? await depositService.list(depositAccounts[0].id)
    : []

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Mobile check deposit</h1>
        <p className="page-subtitle">Deposit a paper check right from your phone. Funds typically available the next business day.</p>
      </div>

      <div className="limitation-banner">
        <AlertTriangle size={18} className="limitation-banner-icon" />
        <div>
          <div className="limitation-banner-title">
            Image quality checks aren't live yet
            <span className="limitation-banner-marker">LIMITATION_DEPOSIT_IMAGE_QUALITY</span>
          </div>
          <div className="limitation-banner-body">
            Right now we accept any capture and review manually. If a deposit gets stuck
            or rejected, there's no retry flow in the app — you'd have to start a new
            submission. We know this is a common pain point (13 customer complaints in
            the last 30 days). Fixing it is in the roadmap.
          </div>
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card card-body-lg">
          <h3 className="font-semibold mb-4">New deposit</h3>
          <div className="form-row">
            <label className="form-label">Deposit into</label>
            <select className="form-select">
              {depositAccounts.map((a) => (
                <option key={a.id} value={a.id}>{a.nickname ?? a.type} · •••• {a.last4}</option>
              ))}
            </select>
          </div>
          <div className="form-row">
            <label className="form-label">Amount (as written on the check)</label>
            <input className="form-input" type="number" placeholder="0.00" step="0.01" />
          </div>
          <div className="form-row">
            <label className="form-label">Front of check</label>
            <button className="btn btn-secondary w-full" type="button"><Camera size={14} /> Capture front</button>
          </div>
          <div className="form-row">
            <label className="form-label">Back of check (endorsed)</label>
            <button className="btn btn-secondary w-full" type="button"><Camera size={14} /> Capture back</button>
          </div>
          <button className="btn btn-primary w-full mt-2">Submit deposit</button>
        </div>

        <div className="card card-body-lg">
          <h3 className="font-semibold mb-4">Recent deposits</h3>
          {recentDeposits.length === 0 ? (
            <EmptyState title="No recent deposits" />
          ) : (
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {recentDeposits.map((d) => (
                <li key={d.id} className="flex justify-between items-center" style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--color-border-light)' }}>
                  <div>
                    <div className="font-semibold">${d.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
                    <div className="text-xs text-muted">Submitted {d.submittedAt.toLocaleDateString()}</div>
                    {d.rejectionReason && (
                      <div className="text-xs text-danger mt-1">{d.rejectionReason}</div>
                    )}
                  </div>
                  <StatusBadge status={d.status} size="sm" />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  )
}
