import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/db'
import { EmptyState } from '@/components/ui'
import { Star } from 'lucide-react'

export default async function BillPayPage() {
  const userId = cookies().get('x-user-id')?.value
  if (!userId) redirect('/login')
  const payees = await prisma.payee.findMany({ where: { ownerUserId: userId }, orderBy: { isFavorite: 'desc' } })

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Pay bills & people</h1>
        <p className="page-subtitle">Your saved payees. Zelle recipients appear here too.</p>
      </div>

      {payees.length === 0 ? (
        <EmptyState title="No saved payees" text="Add one to pay a recurring bill or send money to a friend." />
      ) : (
        <div className="grid grid-3">
          {payees.map((p) => (
            <div key={p.id} className="card card-body">
              <div className="flex justify-between items-start mb-2">
                <div className="font-semibold">{p.nickname ?? p.name}</div>
                {p.isFavorite && <Star size={14} style={{ color: 'var(--color-warning)' }} />}
              </div>
              <div className="text-xs text-muted mb-2">
                {p.rail} {p.accountNumberLast4 && `· ending ${p.accountNumberLast4}`}
              </div>
              {p.zelleHandle && <div className="text-xs text-secondary mb-3">{p.zelleHandle}</div>}
              <button className="btn btn-primary btn-sm w-full">Pay</button>
            </div>
          ))}
        </div>
      )}
    </>
  )
}
