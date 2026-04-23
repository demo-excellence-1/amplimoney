import Link from 'next/link'
import MarketingHeader from '@/components/MarketingHeader'
import MarketingFooter from '@/components/MarketingFooter'

export default function BusinessSavingsPage() {
  return (
    <>
      <MarketingHeader />
      <section className="marketing-section">
        <div className="container-narrow">
          <div className="rate-callout">
            <div className="rate-callout-rate">4.25%</div>
            <div className="rate-callout-label">APY on Business Savings balances over $25,000</div>
            <div className="rate-callout-fine">Tiered rate. Below $25k earns 4.10% APY — still market-leading.</div>
          </div>
          <h1 className="marketing-heading mt-6">Park working capital somewhere useful.</h1>
          <p className="marketing-subhead">
            Keep your operational cash where it's earning. No statement games, no promotional tricks.
          </p>
          <div className="text-center mt-4">
            <Link href="/sign-up" className="btn btn-primary btn-lg">Open business savings</Link>
          </div>
        </div>
      </section>
      <MarketingFooter />
    </>
  )
}
