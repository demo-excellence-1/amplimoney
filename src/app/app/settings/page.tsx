import Link from 'next/link'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/db'
import { Bell, User as UserIcon, MapPin, Shield } from 'lucide-react'

export default async function SettingsPage() {
  const userId = cookies().get('x-user-id')?.value
  if (!userId) redirect('/login')
  const user = (await prisma.user.findUnique({ where: { id: userId }, include: { addresses: true } }))!

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Your profile, addresses, and alert preferences.</p>
      </div>

      <div className="grid grid-2">
        <div className="card card-body-lg">
          <div className="flex items-center gap-3 mb-4"><UserIcon size={18} /><h3 className="font-semibold">Profile</h3></div>
          <div className="form-row">
            <label className="form-label">Name</label>
            <input className="form-input" defaultValue={user.name} />
          </div>
          <div className="form-row">
            <label className="form-label">Email</label>
            <input className="form-input" defaultValue={user.email} disabled />
          </div>
          <div className="form-row">
            <label className="form-label">Phone</label>
            <input className="form-input" defaultValue={user.phone ?? ''} />
          </div>
        </div>

        <div className="card card-body-lg">
          <div className="flex items-center gap-3 mb-4"><MapPin size={18} /><h3 className="font-semibold">Addresses</h3></div>
          {user.addresses.map((a) => (
            <div key={a.id} className="mb-3" style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--color-border-light)' }}>
              <div className="font-semibold text-sm">{a.label}{a.isDefault && ' · Default'}</div>
              <div className="text-sm text-secondary">{a.streetLine1}{a.streetLine2 ? `, ${a.streetLine2}` : ''}</div>
              <div className="text-sm text-secondary">{a.city}, {a.state} {a.zipCode}</div>
            </div>
          ))}
          <button className="btn btn-secondary btn-sm">Add address</button>
        </div>

        <Link href="/app/settings/alerts" className="card card-clickable card-body-lg">
          <div className="flex items-center gap-3 mb-2"><Bell size={18} /><h3 className="font-semibold">Alert preferences</h3></div>
          <p className="text-sm text-secondary">Decide when and how we nudge you about spending, deposits, and rate changes.</p>
          <div className="text-sm text-primary font-semibold mt-3">Configure →</div>
        </Link>

        <div className="card card-body-lg">
          <div className="flex items-center gap-3 mb-2"><Shield size={18} /><h3 className="font-semibold">Security</h3></div>
          <p className="text-sm text-secondary">2FA, device trust, session management.</p>
          <p className="text-xs text-muted mt-3">SMS-based 2FA enabled. Device trust not yet configurable.</p>
        </div>
      </div>
    </>
  )
}
