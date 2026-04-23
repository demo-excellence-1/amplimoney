import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/db'
import { accountService } from '@/services/AccountService'
import { EmptyState, StatusBadge } from '@/components/ui'
import { TransferRail } from '@/lib/enums'
import { computeDailyLimitUsage, formatDailyLimitUsage } from '@/domain/transfer/limits'

export default async function TransfersPage() {
  const userId = cookies().get('x-user-id')?.value
  if (!userId) redirect('/login')
  const accounts = await accountService.listForCustomer(userId)
  const payees = await prisma.payee.findMany({ where: { ownerUserId: userId }, orderBy: { isFavorite: 'desc' } })
  const recentTransfers = await prisma.transfer.findMany({
    where: { fromAccount: { customerId: userId } },
    orderBy: { createdAt: 'desc' },
    take: 10,
    include: { fromAccount: true, toAccount: true, externalPayee: true },
  })

  const zelleUsage = computeDailyLimitUsage(TransferRail.ZELLE, 0)

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Transfers</h1>
        <p className="page-subtitle">Move money between accounts or send to people.</p>
      </div>

      <div className="grid grid-2">
        <div className="card card-body-lg">
          <h3 className="font-semibold mb-4">Internal transfer</h3>
          <div className="form-row">
            <label className="form-label">From</label>
            <select className="form-select">
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.nickname ?? a.type} · ${a.balance.toLocaleString()}
                </option>
              ))}
            </select>
          </div>
          <div className="form-row">
            <label className="form-label">To</label>
            <select className="form-select">
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>{a.nickname ?? a.type}</option>
              ))}
            </select>
          </div>
          <div className="form-row">
            <label className="form-label">Amount</label>
            <input className="form-input" type="number" placeholder="0.00" />
          </div>
          <button className="btn btn-primary w-full">Move money</button>
          <p className="form-hint mt-2">Internal transfers are free and settle instantly.</p>
        </div>

        <div className="card card-body-lg">
          <h3 className="font-semibold mb-4">Send with Zelle</h3>
          <div className="form-row">
            <label className="form-label">Recipient</label>
            <select className="form-select">
              {payees.filter((p) => p.rail === 'ZELLE').map((p) => (
                <option key={p.id} value={p.id}>{p.nickname ?? p.name} ({p.zelleHandle})</option>
              ))}
            </select>
          </div>
          <div className="form-row">
            <label className="form-label">Amount</label>
            <input className="form-input" type="number" placeholder="0.00" />
            <span className="form-hint">{formatDailyLimitUsage(zelleUsage)}</span>
          </div>
          <div className="form-row">
            <label className="form-label">Memo (optional)</label>
            <input className="form-input" placeholder="Dinner split" />
          </div>
          <button className="btn btn-primary w-full">Send Zelle</button>
          <p className="form-hint mt-2">
            Tip: Zelle is instant and irreversible. Double-check the handle — there's no
            "Are you sending to Jane D.?" confirmation screen yet (we hear you, Alina).
          </p>
        </div>
      </div>

      <div className="section mt-6">
        <h2 className="section-title mb-4">Recent transfers</h2>
        {recentTransfers.length === 0 ? (
          <EmptyState title="No transfers yet" text="Completed transfers will show up here." />
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>From</th>
                  <th>To</th>
                  <th>Rail</th>
                  <th>Status</th>
                  <th className="text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {recentTransfers.map((t) => (
                  <tr key={t.id}>
                    <td className="text-sm">{t.createdAt.toLocaleDateString()}</td>
                    <td className="text-sm">{t.fromAccount.nickname ?? t.fromAccount.type}</td>
                    <td className="text-sm">
                      {t.toAccount ? (t.toAccount.nickname ?? t.toAccount.type) : (t.externalPayee?.name ?? 'External')}
                    </td>
                    <td><span className="badge badge-neutral">{t.rail}</span></td>
                    <td><StatusBadge status={t.status} size="sm" /></td>
                    <td className="text-right font-semibold">${t.amount.toLocaleString()}</td>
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
