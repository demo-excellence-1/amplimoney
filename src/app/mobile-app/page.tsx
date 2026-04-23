import Link from 'next/link'
import MarketingHeader from '@/components/MarketingHeader'
import MarketingFooter from '@/components/MarketingFooter'
import { Smartphone, Bell, CreditCard, TrendingUp, Check } from 'lucide-react'

export default function MobileAppPage() {
  return (
    <>
      <MarketingHeader />
      <section className="marketing-section">
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem', alignItems: 'center' }}>
            <div>
              <span className="badge badge-success mb-2">iOS & Android</span>
              <h1 style={{ fontSize: '2.5rem', fontWeight: 800, lineHeight: 1.1, marginBottom: '1rem' }}>
                Your bank, in your pocket.
              </h1>
              <p className="text-secondary mb-6" style={{ fontSize: '1.125rem' }}>
                Deposit checks, lock cards, split rent, and see your FICO score in one app. Average rating 4.7 across 200k reviews.
              </p>
              <div className="flex gap-3">
                <Link href="#" className="btn btn-secondary btn-lg">App Store</Link>
                <Link href="#" className="btn btn-secondary btn-lg">Google Play</Link>
              </div>
            </div>
            <div className="card card-body-lg">
              <h3 className="mb-4 font-semibold">In the app</h3>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {[
                  { icon: Smartphone, text: 'Mobile check deposit (funds next business day)' },
                  { icon: Bell, text: 'Real-time transaction alerts' },
                  { icon: CreditCard, text: 'Lock / unlock cards instantly' },
                  { icon: TrendingUp, text: 'FICO credit score, updated monthly' },
                  { icon: Check, text: 'Zelle with your AmpliMoney contacts' },
                ].map((row, i) => {
                  const Icon = row.icon
                  return (
                    <li key={i} className="flex items-start gap-2">
                      <Icon size={18} style={{ color: 'var(--color-primary)', flexShrink: 0, marginTop: 2 }} />
                      <span className="text-sm">{row.text}</span>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
        </div>
      </section>
      <MarketingFooter />
    </>
  )
}
