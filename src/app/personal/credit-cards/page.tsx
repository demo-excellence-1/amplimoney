import Link from 'next/link'
import MarketingHeader from '@/components/MarketingHeader'
import MarketingFooter from '@/components/MarketingFooter'
import { Home, Plane, Receipt, Sparkles } from 'lucide-react'

export default function PersonalCreditCardsPage() {
  return (
    <>
      <MarketingHeader />
      <section className="marketing-section">
        <div className="container">
          <h1 className="marketing-heading">AmpliCard Rewards</h1>
          <p className="marketing-subhead">
            Turn the biggest line in your budget — rent — into travel you'd actually take.
          </p>
          <div className="feature-grid">
            <div className="feature-tile">
              <div className="feature-icon"><Home size={22} /></div>
              <h3>3× on rent</h3>
              <p>Pay rent through AmpliCard and earn triple points. Up to $250 in bonus points per year.</p>
            </div>
            <div className="feature-tile">
              <div className="feature-icon"><Plane size={22} /></div>
              <h3>Travel at 1.25×</h3>
              <p>Redeem points for flights, hotels, or car rentals at a 25% bonus through our travel portal.</p>
            </div>
            <div className="feature-tile">
              <div className="feature-icon"><Receipt size={22} /></div>
              <h3>Or rent credit at par</h3>
              <p>Prefer simplicity? Redeem points as a credit on next month's rent. No gotchas.</p>
            </div>
          </div>
          <div className="rate-callout mt-6">
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-primary)' }}>
              <Sparkles size={18} style={{ verticalAlign: 'middle' }} /> 18.99% APR · $0 annual fee
            </div>
            <div className="rate-callout-fine">Intro 0.01% APR for 24 months on purchases for qualifying applicants.</div>
            <div className="mt-4">
              <Link href="/sign-up" className="btn btn-primary btn-lg">Apply for AmpliCard</Link>
            </div>
          </div>
        </div>
      </section>
      <MarketingFooter />
    </>
  )
}
