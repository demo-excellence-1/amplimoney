import MarketingHeader from '@/components/MarketingHeader'
import MarketingFooter from '@/components/MarketingFooter'

export default function AboutPage() {
  return (
    <>
      <MarketingHeader />
      <section className="marketing-section">
        <div className="container-narrow">
          <h1 className="marketing-heading">A bank for the way you actually live.</h1>
          <p className="marketing-subhead">
            Most banks ask you to compromise: a high APY <em>or</em> a decent app. Rewards <em>or</em> no fees. A real human <em>or</em> a fast chat. AmpliMoney was built to retire that trade-off.
          </p>

          <div className="card card-body-lg mt-6">
            <h3 className="font-semibold mb-2">Our principles</h3>
            <ol className="text-secondary text-sm" style={{ paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <li>Transparent pricing. No maintenance fees, no minimum balances, no surprise dividends on overdraft.</li>
              <li>Customer-aligned rewards. We earn money when merchants pay interchange — so we share it back with you as points, especially on the non-discretionary line items (hello, rent).</li>
              <li>Product, not features. We only ship what we'd use ourselves. If something doesn't work on day one — like the Subscription Hub our customers keep asking for — we admit it, rather than pretend.</li>
              <li>FDIC-insured. Up to $250,000 per depositor, per ownership category, per insured bank.</li>
            </ol>
          </div>
        </div>
      </section>
      <MarketingFooter />
    </>
  )
}
