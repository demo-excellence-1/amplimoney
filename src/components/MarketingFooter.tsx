import Link from 'next/link'

export default function MarketingFooter() {
  return (
    <footer className="home-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="footer-logo">
              <span className="nav-logo-icon">A</span>
              <span>AmpliMoney</span>
            </div>
            <p className="footer-tagline">Banking that rewards how you actually live.</p>
            <p className="footer-tagline" style={{ fontSize: '0.75rem', marginTop: '0.75rem' }}>
              Member FDIC. Equal Housing Lender.
            </p>
          </div>

          <div className="footer-links">
            <h4>Personal</h4>
            <Link href="/personal/checking">Checking</Link>
            <Link href="/personal/savings">Savings</Link>
            <Link href="/personal/credit-cards">Credit Cards</Link>
            <Link href="/mobile-app">Mobile App</Link>
          </div>

          <div className="footer-links">
            <h4>Business</h4>
            <Link href="/business/checking">Business Checking</Link>
            <Link href="/business/savings">Business Savings</Link>
            <Link href="/business/credit-cards">Business Credit</Link>
          </div>

          <div className="footer-links">
            <h4>Company</h4>
            <Link href="/about">About Us</Link>
            <Link href="/locations">ATMs & Locations</Link>
            <Link href="/help">Help Center</Link>
            <Link href="/login">Login</Link>
          </div>
        </div>

        <div className="footer-bottom">
          <p>Demo application for AI product analysis. Not a real bank.</p>
        </div>
      </div>
    </footer>
  )
}
