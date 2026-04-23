import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { rewardsService } from '@/services/RewardsService'
import { StatCard, EmptyState } from '@/components/ui'
import { Gift, Trophy, Calendar } from 'lucide-react'
import { quoteRedemption } from '@/domain/rewards/redemption'
import { RewardsRedemptionType } from '@/lib/enums'

export default async function RewardsPage() {
  const userId = cookies().get('x-user-id')?.value
  if (!userId) redirect('/login')
  const rewards = await rewardsService.getAccount(userId)

  if (!rewards) {
    return <EmptyState title="No rewards account" text="Open an AmpliCard to start earning." />
  }

  const travelQuote = quoteRedemption(RewardsRedemptionType.TRAVEL, rewards.pointsBalance)
  const rentQuote = quoteRedemption(RewardsRedemptionType.RENT_CREDIT, rewards.pointsBalance)

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">AmpliCard Rewards</h1>
        <p className="page-subtitle">3× points on rent. Redeem for travel, rent credit, or gift cards.</p>
      </div>

      <div className="grid grid-3 mb-6">
        <StatCard label="Points balance" value={rewards.pointsBalance.toLocaleString()} icon={<Gift size={18} />} iconVariant="primary" />
        <StatCard label="Lifetime earned" value={rewards.lifetimeEarned.toLocaleString()} icon={<Trophy size={18} />} iconVariant="warning" />
        <StatCard label="Current tier" value={rewards.tier} icon={<Calendar size={18} />} iconVariant="info" />
      </div>

      <div className="grid grid-2 mb-6">
        <div className="card card-body-lg">
          <h3 className="font-semibold mb-2">Redeem for travel</h3>
          <p className="text-sm text-secondary mb-4">1 point = $0.0125 — a 25% bonus vs. statement credit.</p>
          <div className="stat-value">${travelQuote.dollarValue.toLocaleString()}</div>
          <div className="text-xs text-muted mb-4">value if you redeemed all {rewards.pointsBalance.toLocaleString()} points</div>
          <button className="btn btn-primary">Redeem for travel</button>
        </div>
        <div className="card card-body-lg">
          <h3 className="font-semibold mb-2">Rent credit</h3>
          <p className="text-sm text-secondary mb-4">1 point = $0.01 toward next month's rent on AmpliCard.</p>
          <div className="stat-value">${rentQuote.dollarValue.toLocaleString()}</div>
          <div className="text-xs text-muted mb-4">value if you redeemed all {rewards.pointsBalance.toLocaleString()} points</div>
          <button className="btn btn-secondary">Redeem for rent credit</button>
        </div>
      </div>

      <div className="section">
        <h2 className="section-title mb-4">Activity</h2>
        <div className="table-container">
          <table>
            <thead>
              <tr><th>Date</th><th>Type</th><th>Description</th><th className="text-right">Points</th></tr>
            </thead>
            <tbody>
              {rewards.activity.map((a) => (
                <tr key={a.id}>
                  <td className="text-sm">{a.occurredAt.toLocaleDateString()}</td>
                  <td><span className="badge badge-neutral badge-sm">{a.type}</span></td>
                  <td className="text-sm">{a.description}</td>
                  <td className={`text-right font-semibold ${a.points > 0 ? 'text-success' : 'text-danger'}`}>
                    {a.points > 0 ? '+' : ''}{a.points.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
