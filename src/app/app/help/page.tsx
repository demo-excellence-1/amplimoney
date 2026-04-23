import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { ticketService } from '@/services/TicketService'
import { StatusBadge, EmptyState } from '@/components/ui'
import { MessageSquare } from 'lucide-react'

export default async function CustomerHelpPage() {
  const userId = cookies().get('x-user-id')?.value
  if (!userId) redirect('/login')
  const tickets = await ticketService.listForCustomer(userId)

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Help & support</h1>
        <p className="page-subtitle">Chat with an agent or see the status of an open case.</p>
      </div>

      <div className="card card-body-lg mb-6">
        <div className="flex items-center gap-3">
          <MessageSquare size={22} className="text-primary" />
          <div>
            <div className="font-semibold">Chat with support</div>
            <div className="text-sm text-secondary">Typical response time: a couple of minutes. 24/7.</div>
          </div>
          <button className="btn btn-primary" style={{ marginLeft: 'auto' }}>Start chat</button>
        </div>
      </div>

      <div className="section">
        <h2 className="section-title mb-4">Your tickets</h2>
        {tickets.length === 0 ? (
          <EmptyState title="No open tickets" text="We'll list any you open here." />
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr><th>Subject</th><th>Channel</th><th>Status</th><th>Last update</th></tr>
              </thead>
              <tbody>
                {tickets.map((t) => (
                  <tr key={t.id}>
                    <td>
                      <div className="font-semibold">{t.subject}</div>
                      <div className="text-xs text-muted" style={{ maxWidth: 540 }}>{t.bodyPreview}</div>
                    </td>
                    <td><span className="badge badge-neutral">{t.channel}</span></td>
                    <td><StatusBadge status={t.status} size="sm" /></td>
                    <td className="text-sm text-secondary">{t.lastMessageAt.toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  )
}
