/**
 * MarketingHeader — public-facing top nav used on `/`, `/personal/*`,
 * `/business/*`, `/mobile-app`, `/locations`, `/about`, `/help`, `/sign-up`.
 */

import Link from 'next/link'
import { ChevronDown, User } from 'lucide-react'

export default function MarketingHeader() {
  return (
    <header className="marketing-header">
      <div className="nav-container">
        <Link href="/" className="nav-logo">
          <div className="nav-logo-icon">A</div>
          <span>AmpliMoney</span>
        </Link>

        <div className="marketing-nav">
          <div className="marketing-nav-group">
            <Link href="/personal" className="nav-link">
              Personal <ChevronDown size={14} />
            </Link>
            <div className="marketing-dropdown">
              <Link href="/personal/checking">Checking</Link>
              <Link href="/personal/savings">Savings</Link>
              <Link href="/personal/credit-cards">Credit Cards</Link>
            </div>
          </div>
          <div className="marketing-nav-group">
            <Link href="/business" className="nav-link">
              Business <ChevronDown size={14} />
            </Link>
            <div className="marketing-dropdown">
              <Link href="/business/checking">Business Checking</Link>
              <Link href="/business/savings">Business Savings</Link>
              <Link href="/business/credit-cards">Business Credit</Link>
            </div>
          </div>
          <Link href="/locations" className="nav-link">ATMs & Locations</Link>
          <Link href="/about" className="nav-link">About</Link>
          <Link href="/help" className="nav-link">Help</Link>
        </div>

        <div className="marketing-cta">
          <Link href="/login" className="nav-link">
            <User size={14} /> Login
          </Link>
          <Link href="/sign-up" className="btn btn-primary btn-sm">Open an account</Link>
        </div>
      </div>
    </header>
  )
}
