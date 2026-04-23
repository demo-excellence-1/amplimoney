import Link from 'next/link'
import MarketingHeader from '@/components/MarketingHeader'
import MarketingFooter from '@/components/MarketingFooter'
import { Check, ArrowRight } from 'lucide-react'

export default function PersonalCheckingPage() {
  const perks = [
    'No monthly maintenance fees — ever',
    '$500 bonus after your first $500 direct deposit',
    'Free Zelle, bill pay, and mobile check deposit',
    'Free ATMs at 60,000+ locations',
    'Real-time transaction alerts',
    'FICO score in-app, monthly',
  ]
  return (
    <>
      <MarketingHeader />
      <section className="marketing-section">
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem', alignItems: 'center' }}>
            <div>
              <span className="badge badge-success mb-2">Personal Checking</span>
              <h1 style={{ fontSize: '2.5rem', fontWeight: 800, lineHeight: 1.1, marginBottom: '1rem' }}>
                Everyday checking, with a $500 welcome.
              </h1>
              <p className="text-secondary mb-6" style={{ fontSize: '1.125rem' }}>
                Fee-free. Zero minimums. And an app built to answer "where did my money go?" before you have to ask.
              </p>
              <Link href="/sign-up" className="btn btn-primary btn-lg">Open my checking <ArrowRight size={16} /></Link>
            </div>
            <div className="card card-body-lg">
              <h3 className="mb-4 font-semibold">What's included</h3>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {perks.map((p) => (
                  <li key={p} className="flex items-start gap-2">
                    <Check size={18} style={{ color: 'var(--color-primary)', flexShrink: 0, marginTop: 2 }} />
                    <span className="text-sm">{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
      <MarketingFooter />
    </>
  )
}
