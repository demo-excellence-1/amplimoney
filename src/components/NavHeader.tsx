/**
 * NavHeader Component
 *
 * Role-aware authenticated navigation for AmpliMoney. Rendered on every
 * /app, /agent, and /admin route. The marketing site uses MarketingHeader
 * instead (see MarketingHeader.tsx).
 */

import Link from 'next/link'
import {
  LayoutDashboard,
  ArrowLeftRight,
  Receipt,
  CreditCard,
  Gift,
  Smartphone,
  Headphones,
  Wrench,
  Settings,
  LogOut,
} from 'lucide-react'

type Role = 'customer' | 'support_agent' | 'admin'

interface NavHeaderProps {
  currentRole?: Role
  userName?: string
}

export default function NavHeader({ currentRole = 'customer', userName }: NavHeaderProps) {
  const customerLinks = [
    { href: '/app', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/app/transfers', label: 'Transfer', icon: ArrowLeftRight },
    { href: '/app/pay', label: 'Pay', icon: Receipt },
    { href: '/app/cards', label: 'Cards', icon: CreditCard },
    { href: '/app/rewards', label: 'Rewards', icon: Gift },
    { href: '/app/deposit', label: 'Deposit', icon: Smartphone },
    { href: '/app/help', label: 'Help', icon: Headphones },
  ]

  const agentLinks = [
    { href: '/agent/tickets', label: 'Tickets', icon: Headphones },
    { href: '/agent/disputes', label: 'Disputes', icon: Wrench },
  ]

  const adminLinks = [
    { href: '/admin/disputes', label: 'Disputes', icon: Wrench },
  ]

  const links =
    currentRole === 'support_agent' ? agentLinks :
    currentRole === 'admin' ? adminLinks :
    customerLinks

  return (
    <nav className="nav-header">
      <div className="nav-container">
        <Link href={currentRole === 'customer' ? '/app' : currentRole === 'support_agent' ? '/agent/tickets' : '/admin/disputes'} className="nav-logo">
          <div className="nav-logo-icon">A</div>
          <span>AmpliMoney</span>
        </Link>

        <div className="nav-links">
          <div className="nav-group">
            {links.map((link) => {
              const Icon = link.icon
              return (
                <Link key={link.href} href={link.href} className="nav-link">
                  <Icon size={16} />
                  <span>{link.label}</span>
                </Link>
              )
            })}
          </div>

          <div className="nav-divider" />

          <div className="nav-group">
            <Link href="/app/settings" className="nav-link nav-link-muted">
              <Settings size={16} />
              <span>Settings</span>
            </Link>
            <Link href="/login" className="nav-link nav-link-muted">
              <LogOut size={16} />
              <span>{userName ? `Switch (${userName.split(' ')[0]})` : 'Log out'}</span>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  )
}
