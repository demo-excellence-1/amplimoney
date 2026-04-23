import Link from 'next/link'
import { Wallet, PiggyBank, CreditCard as CreditCardIcon } from 'lucide-react'

interface AccountCardProps {
  id: string
  type: string
  subtype: string
  nickname: string | null
  last4: string
  balance: number
  interestRateBps: number
}

export default function AccountCard({
  id,
  type,
  subtype,
  nickname,
  last4,
  balance,
  interestRateBps,
}: AccountCardProps) {
  const Icon = type === 'SAVINGS' ? PiggyBank : type === 'CREDIT_CARD' ? CreditCardIcon : Wallet
  const apy = interestRateBps / 100

  const isCredit = type === 'CREDIT_CARD'
  const balanceLabel = isCredit ? 'Balance owed' : 'Available'
  const displayAmount = isCredit ? Math.abs(balance) : balance

  return (
    <Link href={`/app/accounts/${id}`} style={{ textDecoration: 'none' }}>
      <div className="card card-clickable account-card">
        <div className="account-card-top">
          <div className={`account-card-icon account-card-icon-${type.toLowerCase()}`}>
            <Icon size={20} />
          </div>
          <div className="account-card-meta">
            <span className="account-card-type">{formatType(type)}</span>
            {subtype === 'BUSINESS' && <span className="badge badge-info badge-sm">Business</span>}
          </div>
        </div>
        <div className="account-card-name">{nickname ?? formatType(type)}</div>
        <div className="account-card-last4">•••• {last4}</div>
        <div className="account-card-balance">
          <span className="account-card-balance-label">{balanceLabel}</span>
          <span className="account-card-balance-value">
            ${displayAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>
        {apy > 0 && !isCredit && (
          <div className="account-card-apy">{apy.toFixed(2)}% APY</div>
        )}
        {isCredit && (
          <div className="account-card-apy">{(interestRateBps / 100).toFixed(2)}% APR</div>
        )}
      </div>
    </Link>
  )
}

function formatType(type: string): string {
  switch (type) {
    case 'CHECKING': return 'Checking'
    case 'SAVINGS': return 'Savings'
    case 'CREDIT_CARD': return 'Credit Card'
    default: return type
  }
}
