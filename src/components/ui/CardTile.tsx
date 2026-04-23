import { Lock, Unlock } from 'lucide-react'

interface CardTileProps {
  nickname: string | null
  last4: string
  network: string
  type: string
  status: string
  isVirtual: boolean
  expiresAt: Date
}

export default function CardTile({
  nickname,
  last4,
  network,
  type,
  status,
  isVirtual,
  expiresAt,
}: CardTileProps) {
  const isLocked = status === 'LOCKED'
  const variant = type === 'CREDIT' ? 'card-tile-credit' : 'card-tile-debit'

  return (
    <div className={`card-tile ${variant}`}>
      <div className="card-tile-top">
        <span className="card-tile-nickname">{nickname ?? `${type} Card`}</span>
        <span className="card-tile-network">{network}</span>
      </div>
      <div className="card-tile-number">•••• •••• •••• {last4}</div>
      <div className="card-tile-bottom">
        <div>
          <div className="card-tile-label">Expires</div>
          <div className="card-tile-value">
            {String(expiresAt.getMonth() + 1).padStart(2, '0')}/{String(expiresAt.getFullYear()).slice(-2)}
          </div>
        </div>
        <div className="card-tile-status">
          {isLocked ? (
            <span className="card-tile-chip card-tile-chip-locked"><Lock size={12} /> Locked</span>
          ) : (
            <span className="card-tile-chip card-tile-chip-active"><Unlock size={12} /> Active</span>
          )}
          {isVirtual && <span className="card-tile-chip card-tile-chip-virtual">Virtual</span>}
        </div>
      </div>
    </div>
  )
}
