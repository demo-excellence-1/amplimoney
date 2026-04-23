import { ticketService } from '@/services/TicketService'
import { StatusBadge, EmptyState } from '@/components/ui'

export default async function AgentTicketsPage() {
  const tickets = await ticketService.listQueueForAgent()

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Ticket queue</h1>
        <p className="page-subtitle">Open and escalated tickets. Oldest first.</p>
      </div>

      {tickets.length === 0 ? (
        <EmptyState title="Queue is empty" text="No open or escalated tickets right now." />
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Subject</th>
                <th>Customer</th>
                <th>Channel</th>
                <th>Tag</th>
                <th>Status</th>
                <th>Last update</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((t) => (
                <tr key={t.id}>
                  <td>
                    <div className="font-semibold">{t.subject}</div>
                    <div className="text-xs text-muted" style={{ maxWidth: 540 }}>{t.bodyPreview}</div>
                  </td>
                  <td className="text-sm">{t.customer.name}</td>
                  <td><span className="badge badge-neutral">{t.channel}</span></td>
                  <td><span className="badge badge-info badge-sm">{t.primaryTag.replace(/_/g, ' ')}</span></td>
                  <td><StatusBadge status={t.status} size="sm" /></td>
                  <td className="text-sm text-secondary">{t.lastMessageAt.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
