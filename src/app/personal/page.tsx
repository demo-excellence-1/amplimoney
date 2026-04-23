import Link from 'next/link'
import MarketingHeader from '@/components/MarketingHeader'
import MarketingFooter from '@/components/MarketingFooter'
import { Wallet, PiggyBank, CreditCard, ArrowRight } from 'lucide-react'

export default function PersonalHubPage() {
  const products = [
    { href: '/personal/checking', title: 'Personal Checking', icon: Wallet, desc: '$500 signup bonus. No monthly fees.' },
    { href: '/personal/savings', title: 'Personal Savings', icon: PiggyBank, desc: '4.10% APY. No minimums.' },
    { href: '/personal/credit-cards', title: 'AmpliCard Rewards', icon: CreditCard, desc: '3× points on rent. Travel at 1.25×.' },
  ]
  return (
    <>
      <MarketingHeader />
      <section className="marketing-section">
        <div className="container">
          <h1 className="marketing-heading">Personal banking</h1>
          <p className="marketing-subhead">Everyday accounts that work harder for everyday people.</p>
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
