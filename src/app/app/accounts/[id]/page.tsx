import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { accountService } from '@/services/AccountService'
import { TransactionRow, EmptyState } from '@/components/ui'
import { ArrowLeft } from 'lucide-react'

export default async function AccountDetailPage({ params }: { params: { id: string } }) {
  const userId = cookies().get('x-user-id')?.value
  if (!userId) redirect('/login')
  const account = await accountService.getAccountWithTransactions(params.id)
  if (!account || account.customerId !== userId) notFound()

  const isCredit = account.type === 'CREDIT_CARD'
  const balance = isCredit ? Math.abs(account.balance) : account.balance

  return (
    <>
      <Link href="/app" className="text-secondary text-sm flex items-center gap-2 mb-4">
        <ArrowLeft size={14} /> Back to dashboard
      </Link>

      <div className="card card-body-lg mb-6">
        <div className="flex justify-between items-start">
          <div>
            <div className="text-xs text-muted" style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {account.type.replace('_', ' ')} · {account.subtype}
            </div>
            <h1 className="page-title">{account.nickname ?? account.type}</h1>
            <div className="text-sm text-muted">•••• {account.last4}</div>
          </div>
          <div className="text-right">
            <div className="text-xs text-muted">{isCredit ? 'Balance owed' : 'Available'}</div>
            <div className="stat-value">${balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            {account.interestRateBps > 0 && (
              <div className="text-xs text-primary font-semibold mt-2">
                {(account.interestRateBps / 100).toFixed(2)}% {isCredit ? 'APR' : 'APY'}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="section">
        <div className="section-header">
          <h2 className="section-title">Activity</h2>
          <span className="text-sm text-muted">{account.transactions.length} recent transactions</span>
        </div>
        {account.transactions.length === 0 ? (
          <EmptyState title="No activity yet" text="Once this account is used, transactions will show up here." />
        ) : (
          <div className="tx-list">
            {account.transactions.map((tx) => (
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
