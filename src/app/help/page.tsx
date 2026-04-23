import Link from 'next/link'
import MarketingHeader from '@/components/MarketingHeader'
import MarketingFooter from '@/components/MarketingFooter'
import { Smartphone, CreditCard, ShieldCheck, MessageSquare } from 'lucide-react'

export default function HelpCenterPage() {
  const categories = [
    { icon: Smartphone, title: 'Mobile app', blurb: 'Troubleshoot deposits, alerts, and Zelle.' },
    { icon: CreditCard, title: 'Cards', blurb: 'Lock / unlock, replace a stolen card, virtual cards.' },
    { icon: ShieldCheck, title: 'Security', blurb: '2FA, device trust, fraud alerts, disputes.' },
    { icon: MessageSquare, title: 'Talk to a human', blurb: 'Chat is 24/7. Email responds within 24 hours.' },
  ]

  return (
    <>
      <MarketingHeader />
      <section className="marketing-section">
        <div className="container">
          <h1 className="marketing-heading">Help Center</h1>
          <p className="marketing-subhead">How can we help?</p>
          <div className="feature-grid">
            {categories.map((c) => {
              const Icon = c.icon
              return (
                <div key={c.title} className="feature-tile">
                  <div className="feature-icon"><Icon size={22} /></div>
                  <h3>{c.title}</h3>
                  <p>{c.blurb}</p>
                </div>
              )
            })}
          </div>

          <div className="card card-body-lg mt-6">
            <h3 className="font-semibold mb-2">Popular topics</h3>
            <ul className="text-sm text-secondary" style={{ paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <li>Why is my mobile deposit stuck in PENDING REVIEW?</li>
              <li>How do I change my AmpliCard alert threshold?</li>
              <li>How many subscriptions am I paying for? (Coming soon — we're building a Subscriptions tab.)</li>
              <li>Why did my card lock during a legitimate purchase?</li>
              <li>How do I redeem points for rent credit instead of travel?</li>
            </ul>
            <div className="mt-4">
              <Link href="/login" className="btn btn-primary">Sign in to contact support</Link>
            </div>
          </div>
        </div>
      </section>
      <MarketingFooter />
    </>
  )
}
