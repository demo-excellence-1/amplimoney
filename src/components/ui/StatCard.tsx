import { ReactNode } from 'react'

interface StatCardProps {
  label: string
  value: string
  icon?: ReactNode
  iconVariant?: 'primary' | 'success' | 'warning' | 'info'
}

export default function StatCard({ label, value, icon, iconVariant = 'primary' }: StatCardProps) {
  return (
    <div className="stat-card">
      {icon && <div className={`stat-icon stat-icon-${iconVariant}`}>{icon}</div>}
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  )
}
