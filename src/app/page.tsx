/**
 * AmpliMoney — Marketing homepage.
 *
 * Mirrors the public amplimoney.amplitude.com homepage at an IA level:
 *   - Hero with the $500 checking signup bonus
 *   - Rewards USP ("points on rent")
 *   - Savings APY callout
 *   - Mobile app spotlight
 *   - Business banking teaser
 */

import Link from 'next/link'
import MarketingHeader from '@/components/MarketingHeader'
import MarketingFooter from '@/components/MarketingFooter'
import { ArrowRight, Sparkles, Home, PiggyBank, Shield, Smartphone, TrendingUp, Landmark } from 'lucide-react'

export default function HomePage() {
  return (
    <>
      <MarketingHeader />

      {/* Hero */}
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <div>
              <span className="hero-badge-top"><Sparkles size={14} /> Banking that rewards how you actually live</span>
              <h1 className="hero-title">
                Earn <span style={{ color: '#a7f3d0' }}>$500</span> when you open<br />
                a new Checking account.
              </h1>
              <p className="hero-subtitle">
                No monthly fees. No minimums. Plus points on rent — because the largest line in your budget should earn too.
              </p>
              <div className="hero-ctas">
                <Link href="/sign-up" className="btn btn-primary btn-lg">
                  Open an account <ArrowRight size={16} />
                </Link>
                <Link href="/personal/checking" className="btn btn-secondary btn-lg" style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: '1px solid rgba(255,255,255,0.2)' }}>
                  Learn more
                </Link>
              </div>
            </div>

            <div className="hero-tile">
              <div className="hero-tile-headline">Your AmpliCard snapshot</div>
              <div className="hero-tile-row">
                <span className="hero-tile-label">3× points on rent</span>
                <span className="hero-tile-value">UP TO $250/yr</span>
              </div>
              <div className="hero-tile-row">
                <span className="hero-tile-label">Savings APY</span>
                <span className="hero-tile-value">4.10%</span>
              </div>
              <div className="hero-tile-row">
                <span className="hero-tile-label">Zelle · Bill pay · FICO</span>
                <span className="hero-tile-value">Built in</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature grid */}
      <section className="marketing-section marketing-section-alt">
        <div className="container">
          <h2 className="marketing-heading">A bank you won't forget you're using</h2>
          <p className="marketing-subhead">
            Six things we do differently, all in one app.
          </p>
          <div className="feature-grid">
            <div className="feature-tile">
              <div className="feature-icon"><Home size={22} /></div>
              <h3>Points on rent</h3>
              <p>Pay rent through AmpliCard and earn 3× points — redeemable for travel or rent credit.</p>
            </div>
            <div className="feature-tile">
              <div className="feature-icon"><PiggyBank size={22} /></div>
              <h3>4.10% APY on Savings</h3>
              <p>No minimums, no fees, and no chasing teaser rates. A genuinely competitive APY.</p>
            </div>
            <div className="feature-tile">
              <div className="feature-icon"><TrendingUp size={22} /></div>
              <h3>FICO in-app</h3>
              <p>Your credit score, updated monthly. Free. Without the dark patterns.</p>
            </div>
            <div className="feature-tile">
              <div className="feature-icon"><Smartphone size={22} /></div>
              <h3>Mobile check deposit</h3>
              <p>Deposit checks from your phone. Funds typically available the next business day.</p>
            </div>
            <div className="feature-tile">
              <div className="feature-icon"><Shield size={22} /></div>
              <h3>Fraud-aware by default</h3>
              <p>Real-time alerts on every purchase over your threshold and easy one-tap disputes.</p>
            </div>
            <div className="feature-tile">
              <div className="feature-icon"><Landmark size={22} /></div>
              <h3>Business banking</h3>
              <p>A dedicated business checking account — same app, same card, separate ledgers.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Rate callout */}
      <section className="marketing-section">
        <div className="container-narrow">
          <div className="rate-callout">
            <div className="rate-callout-rate">4.10%</div>
            <div className="rate-callout-label">APY on High-Yield Savings</div>
            <div className="rate-callout-fine">Variable rate, no minimum balance. APY current as of today.</div>
            <div style={{ marginTop: '1.5rem' }}>
              <Link href="/personal/savings" className="btn btn-primary btn-lg">See savings details</Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA banner */}
      <section className="marketing-section">
        <div className="container-narrow">
          <div className="cta-banner">
            <h2>Ready to switch?</h2>
            <p>Open an account in about five minutes. We'll even help you move your direct deposit.</p>
            <Link href="/sign-up" className="btn btn-primary btn-lg">Open my account <ArrowRight size={16} /></Link>
          </div>
        </div>
      </section>

      <MarketingFooter />
    </>
  )
}
