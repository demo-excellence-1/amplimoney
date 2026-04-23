interface StatusBadgeProps {
  status: string
  size?: 'sm' | 'md'
}

const STATUS_VARIANT: Record<string, string> = {
  POSTED: 'badge-success',
  PENDING: 'badge-warning',
  PENDING_REVIEW: 'badge-warning',
  FAILED: 'badge-danger',
  DISPUTED: 'badge-purple',
  REJECTED: 'badge-danger',
  STUCK: 'badge-danger',
  COMPLETED: 'badge-success',
  CANCELLED: 'badge-neutral',
  SCHEDULED: 'badge-info',
  ACTIVE: 'badge-success',
  LOCKED: 'badge-warning',
  EXPIRED: 'badge-neutral',
  OPEN: 'badge-warning',
  PENDING_CUSTOMER: 'badge-info',
  ESCALATED: 'badge-danger',
  RESOLVED: 'badge-success',
  UNDER_REVIEW: 'badge-info',
  APPROVED: 'badge-success',
  DENIED: 'badge-danger',
  CLOSED: 'badge-neutral',
}

export default function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const variant = STATUS_VARIANT[status] ?? 'badge-neutral'
  const klass = `badge ${variant}${size === 'sm' ? ' badge-sm' : ''}`
  return <span className={klass}>{status.replace(/_/g, ' ').toLowerCase()}</span>
}
