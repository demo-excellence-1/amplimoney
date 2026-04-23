import Link from 'next/link'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/db'
import { accountService } from '@/services/AccountService'
import { rewardsService } from '@/services/RewardsService'
import { AccountCard, StatCard, TransactionRow, EmptyState } from '@/components/ui'
import { Wallet, TrendingUp, Gift, Sparkles } from 'lucide-react'

export default async function DashboardPage() {
  const userId = cookies().get('x-user-id')?.value
  if (!userId) redirect('/login')
  const user = (await prisma.user.findUnique({ where: { id: userId } }))!
  const accounts = await accountService.listForCustomer(user.id)
  const recent = await accountService.recentTransactions(user.id, 12)
  const totals = await accountService.summaryTotals(user.id)
  const rewards = await rewardsService.getAccount(user.id)

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Welcome back, {user.name.split(' ')[0]}.</h1>
        <p className="page-subtitle">Here's what's happening across your accounts.</p>
      </div>

      <div className="grid grid-3 mb-6">
        <StatCard
          label="Total on deposit"
          value={`$${totals.totalDeposits.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          icon={<Wallet size={18} />}
          iconVariant="primary"
        />
        <StatCard
          label="Credit card balance"
          value={`$${totals.totalCreditOwed.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          icon={<TrendingUp size={18} />}
          iconVariant="warning"
        />
        <StatCard
          label="Rewards points"
          value={rewards ? `${rewards.pointsBalance.toLocaleString()}` : '—'}
          icon={<Gift size={18} />}
          iconVariant="success"
        />
      </div>

      <div className="section">
        <div className="section-header">
          <h2 className="section-title">Your accounts</h2>
          <Link href="/app/transfers" className="btn btn-secondary btn-sm">Make a transfer</Link>
        </div>
        <div className="grid grid-3">
          {accounts.map((a) => (
            <AccountCard
              key={a.id}
              id={a.id}
              type={a.type}
              subtype={a.subtype}
              nickname={a.nickname}
              last4={a.last4}
              balance={a.balance}
              interestRateBps={a.interestRateBps}
            />
          ))}
        </div>
      </div>

      <div className="section">
        <div className="section-header">
          <h2 className="section-title">Recent activity</h2>
          <Link href="/app/subscriptions" className="btn btn-secondary btn-sm">
            <Sparkles size={14} /> See recurring charges
          </Link>
        </div>
        {recent.length === 0 ? (
          <EmptyState title="Nothing yet" text="Transactions will show up here as they post." />
        ) : (
          <div className="tx-list">
            {recent.map((tx) => (
              <TransactionRow
                key={tx.id}
                merchantName={tx.merchantName}
                description={tx.description}
                amount={tx.amount}
                status={tx.status}
                type={tx.type}
                mcc={tx.mcc}
                postedAt={tx.postedAt}
                createdAt={tx.createdAt}
                isSubscription={tx.isSubscription}
              />
            ))}
          </div>
        )}
      </div>
    </>
  )
}
