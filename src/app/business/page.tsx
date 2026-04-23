import Link from 'next/link'
import MarketingHeader from '@/components/MarketingHeader'
import MarketingFooter from '@/components/MarketingFooter'
import { Briefcase, Banknote, CreditCard, ArrowRight } from 'lucide-react'

export default function BusinessHubPage() {
  const products = [
    { href: '/business/checking', title: 'Business Checking', icon: Briefcase, desc: 'No fees up to 200 transactions/month.' },
    { href: '/business/savings', title: 'Business Savings', icon: Banknote, desc: 'Tiered APY up to 4.25% for balances over $25k.' },
    { href: '/business/credit-cards', title: 'AmpliCard for Business', icon: CreditCard, desc: '2× points on office supplies, software, and ads.' },
  ]
  return (
    <>
      <MarketingHeader />
      <section className="marketing-section">
        <div className="container">
          <h1 className="marketing-heading">Business banking</h1>
          <p className="marketing-subhead">
            Purpose-built accounts for freelancers, contractors, and small teams.
          </p>
          <div className="feature-grid">
            {products.map((p) => {
              const Icon = p.icon
              return (
                <Link key={p.href} href={p.href} className="feature-tile" style={{ display: 'block' }}>
                  <div className="feature-icon"><Icon size={22} /></div>
                  <h3>{p.title}</h3>
                  <p>{p.desc}</p>
                  <div className="mt-4 text-primary font-semibold text-sm flex items-center gap-2">
                    Learn more <ArrowRight size={14} />
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </section>
      <MarketingFooter />
    </>
  )
}
