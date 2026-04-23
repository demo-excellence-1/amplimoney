import MarketingHeader from '@/components/MarketingHeader'
import MarketingFooter from '@/components/MarketingFooter'
import { MapPin } from 'lucide-react'

const SAMPLE_LOCATIONS = [
  { name: 'Mission — SF',          address: '2230 Mission St, San Francisco, CA 94110',         type: 'Branch + ATM' },
  { name: 'Downtown Chicago',      address: '230 W Monroe St, Chicago, IL 60606',               type: 'Branch + ATM' },
  { name: 'South Congress Austin', address: '1621 S Congress Ave, Austin, TX 78704',            type: 'Branch + ATM' },
  { name: 'Brooklyn Heights',      address: '71 Clark St, Brooklyn, NY 11201',                  type: 'ATM only' },
  { name: 'Capitol Hill Seattle',  address: '400 Broadway E, Seattle, WA 98102',                type: 'ATM only' },
  { name: 'Mid-City LA',           address: '5800 Wilshire Blvd, Los Angeles, CA 90036',        type: 'Branch + ATM' },
]

export default function LocationsPage() {
  return (
    <>
      <MarketingHeader />
      <section className="marketing-section">
        <div className="container">
          <h1 className="marketing-heading">ATMs & Locations</h1>
          <p className="marketing-subhead">
            Sixty-thousand surcharge-free ATMs nationwide, plus a handful of branches for when you need to sit down with someone.
          </p>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Location</th>
                  <th>Address</th>
                  <th>Type</th>
                </tr>
              </thead>
              <tbody>
                {SAMPLE_LOCATIONS.map((loc) => (
                  <tr key={loc.name}>
                    <td className="font-semibold">
                      <span className="flex items-center gap-2">
                        <MapPin size={14} /> {loc.name}
                      </span>
                    </td>
                    <td className="text-sm text-secondary">{loc.address}</td>
                    <td>
                      <span className="badge badge-info">{loc.type}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
      <MarketingFooter />
    </>
  )
}
