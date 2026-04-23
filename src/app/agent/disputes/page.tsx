import { disputeService } from '@/services/DisputeService'
import { StatusBadge, EmptyState } from '@/components/ui'

export default async function AgentDisputesPage() {
  const disputes = await disputeService.listPending()

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Open disputes</h1>
        <p className="page-subtitle">Triage view. Admins resolve from <code>/admin/disputes</code>.</p>
      </div>

      {disputes.length === 0 ? (
        <EmptyState title="No open disputes" />
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Customer</th>
                <th>Reason</th>
                <th>Detail</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Filed</th>
              </tr>
            </thead>
            <tbody>
              {disputes.map((d) => (
                <tr key={d.id}>
                  <td className="text-sm font-semibold">{d.requester.name}</td>
                  <td><span className="badge badge-warning">{d.reason.replace(/_/g, ' ')}</span></td>
                  <td className="text-sm" style={{ maxWidth: 360 }}>{d.reasonDetail}</td>
                  <td className="font-semibold">${d.amount.toFixed(2)}</td>
                  <td><StatusBadge status={d.status} size="sm" /></td>
                  <td className="text-sm text-secondary">{d.requestedAt.toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
