import Link from 'next/link'
import MarketingHeader from '@/components/MarketingHeader'
import MarketingFooter from '@/components/MarketingFooter'
import { AlertTriangle } from 'lucide-react'

/**
 * Static signup page — demo only. The real onboarding flow (KYC, disclosures,
 * funding) is deliberately not built. Jumping to /login simulates "account
 * created" by letting the user pick a seeded persona.
 */
export default function SignUpPage() {
  return (
    <>
      <MarketingHeader />
      <section className="marketing-section">
        <div className="container-narrow">
          <h1 className="marketing-heading">Open an AmpliMoney account</h1>
          <p className="marketing-subhead">
            About five minutes. You'll need a government ID and your Social Security number.
          </p>

          <div className="limitation-banner">
            <AlertTriangle size={18} className="limitation-banner-icon" />
            <div>
              <div className="limitation-banner-title">Demo shortcut</div>
              <div className="limitation-banner-body">
                This is a mock codebase used for AI product analysis. The full onboarding
                (KYC, funding, disclosures) isn't implemented. Use the Login screen to pick
                an already-seeded persona (Jordan Chen, Nadine Harper, Andre Beltran, Maya
                the support agent, or Ops admin).
              </div>
            </div>
          </div>

          <div className="card card-body-lg mt-6">
            <div className="form-row">
              <label className="form-label">Legal name</label>
              <input className="form-input" placeholder="Jordan Chen" disabled />
            </div>
            <div className="form-row">
              <label className="form-label">Email</label>
              <input className="form-input" type="email" placeholder="jordan@example.com" disabled />
            </div>
            <div className="form-row">
              <label className="form-label">Product</label>
              <select className="form-select" disabled>
                <option>Personal Checking ($500 bonus)</option>
                <option>Personal Savings (4.10% APY)</option>
                <option>AmpliCard Rewards</option>
              </select>
            </div>
            <Link href="/login" className="btn btn-primary btn-lg w-full">Continue → pick a demo persona</Link>
          </div>
        </div>
      </section>
      <MarketingFooter />
    </>
  )
}
