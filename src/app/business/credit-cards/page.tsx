import Link from 'next/link'
import MarketingHeader from '@/components/MarketingHeader'
import MarketingFooter from '@/components/MarketingFooter'
import { MonitorSmartphone, Megaphone, ShoppingBag } from 'lucide-react'

export default function BusinessCreditCardsPage() {
  return (
    <>
      <MarketingHeader />
      <section className="marketing-section">
        <div className="container">
          <h1 className="marketing-heading">AmpliCard for Business</h1>
          <p className="marketing-subhead">
            2× points in the categories small businesses actually spend on — and unlimited virtual cards for every project.
          </p>
          <div className="feature-grid">
            <div className="feature-tile">
              <div className="feature-icon"><MonitorSmartphone size={22} /></div>
              <h3>2× on software</h3>
              <p>Every SaaS subscription earns double — and virtual cards per vendor make cancellations painless.</p>
            </div>
            <div className="feature-tile">
              <div className="feature-icon"><Megaphone size={22} /></div>
              <h3>2× on advertising</h3>
              <p>Meta Ads, Google Ads, LinkedIn Ads — all earn 2× points.</p>
            </div>
            <div className="feature-tile">
              <div className="feature-icon"><ShoppingBag size={22} /></div>
              <h3>2× on office supplies</h3>
              <p>From printer ink to Herman Miller chairs — Office Depot, Staples, Amazon Business.</p>
            </div>
          </div>
          <div className="cta-banner mt-6">
            <h2>Employee cards included</h2>
            <p>Issue a virtual or physical card to any employee. Set a per-card spend limit and a category whitelist in minutes.</p>
            <Link href="/sign-up" className="btn btn-primary btn-lg">Apply for AmpliCard Business</Link>
          </div>
        </div>
      </section>
      <MarketingFooter />
    </>
  )
}
