import Link from 'next/link'
import MarketingHeader from '@/components/MarketingHeader'
import MarketingFooter from '@/components/MarketingFooter'

export default function PersonalSavingsPage() {
  return (
    <>
      <MarketingHeader />
      <section className="marketing-section">
        <div className="container-narrow">
          <div className="rate-callout">
            <div className="rate-callout-rate">4.10%</div>
            <div className="rate-callout-label">APY on High-Yield Savings</div>
            <div className="rate-callout-fine">Variable rate. No minimum balance. No monthly fees.</div>
          </div>
          <h1 className="marketing-heading mt-6">Savings that keep up.</h1>
          <p className="marketing-subhead">
            Open a savings account in minutes. Link it to checking for automatic weekly sweeps, or use it as your primary emergency fund — your call.
          </p>
          <div className="text-center mt-4">
            <Link href="/sign-up" className="btn btn-primary btn-lg">Open my savings</Link>
          </div>
        </div>
      </section>
      <MarketingFooter />
    </>
  )
}
