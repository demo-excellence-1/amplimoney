/**
 * Demo login screen. Pick one of the seeded personas and the app stores the
 * user's id in a cookie (`x-user-id`) that API routes read via auth.ts.
 *
 * Intentionally client-side so the selection persists without a real auth
 * backend. A production build would use NextAuth or similar.
 */

'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import MarketingHeader from '@/components/MarketingHeader'
import { User as UserIcon, Headphones, Shield } from 'lucide-react'

interface Persona {
  email: string
  name: string
  roleTag: string
  href: string
  icon: typeof UserIcon
}

const PERSONAS: Persona[] = [
  { email: 'jordan@example.com',   name: 'Jordan Chen',   roleTag: 'CUSTOMER',       href: '/app',            icon: UserIcon },
  { email: 'nadine@example.com',   name: 'Nadine Harper', roleTag: 'CUSTOMER',       href: '/app',            icon: UserIcon },
  { email: 'andre@example.com',    name: 'Andre Beltran', roleTag: 'CUSTOMER',       href: '/app',            icon: UserIcon },
  { email: 'maya@amplimoney.com',  name: 'Maya Okafor',   roleTag: 'SUPPORT_AGENT',  href: '/agent/tickets',  icon: Headphones },
  { email: 'ops@amplimoney.com',   name: 'Ops Admin',     roleTag: 'ADMIN',          href: '/admin/disputes', icon: Shield },
]

export default function LoginPage() {
  const [users, setUsers] = useState<Array<{ id: string; email: string; name: string; role: string }>>([])

  useEffect(() => {
    fetch('/api/demo/users')
      .then((r) => r.json())
      .then((data) => setUsers(data.users ?? []))
      .catch(() => setUsers([]))
  }, [])

  function selectUser(id: string) {
    document.cookie = `x-user-id=${id}; path=/; max-age=${60 * 60 * 8}`
  }

  return (
    <>
      <MarketingHeader />
      <div className="login-container">
        <div className="login-card">
          <div className="login-title">Pick a demo persona</div>
          <p className="login-subtitle">
            This is a mock codebase for AI product analysis. Auth is simplified —
            click a persona to log in instantly.
          </p>

          <div className="login-role-list">
            {PERSONAS.map((p) => {
              const dbUser = users.find((u) => u.email === p.email)
              const Icon = p.icon
              return (
                <Link
                  key={p.email}
                  href={dbUser ? p.href : '/login'}
                  className="login-role"
                  onClick={() => dbUser && selectUser(dbUser.id)}
                >
                  <div className="login-role-avatar"><Icon size={20} /></div>
                  <div>
                    <div className="login-role-name">{p.name}</div>
                    <div className="login-role-email">{p.email}</div>
                  </div>
                  <span className="badge badge-neutral login-role-tag">{p.roleTag}</span>
                </Link>
              )
            })}
          </div>

          {users.length === 0 && (
            <p className="text-xs text-muted mt-4">
              Loading demo users… run <code>npm run db:reset</code> if this list stays empty.
            </p>
          )}
        </div>
      </div>
    </>
  )
}
