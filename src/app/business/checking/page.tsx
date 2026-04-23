import Link from 'next/link'
import MarketingHeader from '@/components/MarketingHeader'
import MarketingFooter from '@/components/MarketingFooter'
import { Check, ArrowRight } from 'lucide-react'

export default function BusinessCheckingPage() {
  const perks = [
    'No monthly fees on up to 200 transactions/month',
    'Free incoming ACH and wire transfers',
    'Sub-accounts for sales tax and payroll reserves',
    'Multi-user access with spend limits',
    'QuickBooks and Gusto integrations',
    'Dedicated account manager once your balance crosses $25k',
  ]
  return (
    <>
      <MarketingHeader />
      <section className="marketing-section">
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem', alignItems: 'center' }}>
            <div>
              <span className="badge badge-info mb-2">Business Checking</span>
              <h1 style={{ fontSize: '2.5rem', fontWeight: 800, lineHeight: 1.1, marginBottom: '1rem' }}>
                Keep the books straight. Keep the money moving.
              </h1>
              <p className="text-secondary mb-6" style={{ fontSize: '1.125rem' }}>
                A business account that clears the "is this a personal expense?" friction from your day.
              </p>
              <Link href="/sign-up" className="btn btn-primary btn-lg">Open a business account <ArrowRight size={16} /></Link>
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
