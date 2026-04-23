import StatusBadge from './StatusBadge'
import { ShoppingBag, ArrowDownLeft, ArrowUpRight, Banknote, Sparkles } from 'lucide-react'

interface TransactionRowProps {
  merchantName: string | null
  description: string
  amount: number
  status: string
  type: string
  mcc?: string | null
  postedAt?: Date | null
  createdAt: Date
  isSubscription?: boolean
}

export default function TransactionRow({
  merchantName,
  description,
  amount,
  status,
  type,
  mcc,
  postedAt,
  createdAt,
  isSubscription,
}: TransactionRowProps) {
  const isCredit = amount > 0
  const Icon = pickIcon(type)
  const when = postedAt ?? createdAt
  const sign = isCredit ? '+' : '−'

  return (
    <div className="tx-row">
      <div className={`tx-icon tx-icon-${isCredit ? 'credit' : 'debit'}`}>
        <Icon size={16} />
      </div>
      <div className="tx-body">
        <div className="tx-merchant">
          {merchantName ?? description}
          {isSubscription && <Sparkles size={12} className="tx-sub-marker" />}
        </div>
        <div className="tx-meta">
          <span>{when.toLocaleDateString([], { month: 'short', day: 'numeric' })}</span>
          {mcc && mcc !== '0000' && <span className="tx-mcc">MCC {mcc}</span>}
          <StatusBadge status={status} size="sm" />
        </div>
      </div>
      <div className={`tx-amount tx-amount-${isCredit ? 'credit' : 'debit'}`}>
        {sign}${Math.abs(amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </div>
    </div>
  )
}

function pickIcon(type: string) {
  switch (type) {
    case 'CREDIT':   return ArrowDownLeft
    case 'DEPOSIT':  return Banknote
    case 'TRANSFER': return ArrowUpRight
    case 'INTEREST': return Sparkles
    default:         return ShoppingBag
  }
}
