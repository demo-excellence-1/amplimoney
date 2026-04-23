import { disputeService } from '@/services/DisputeService'
import { StatusBadge, EmptyState } from '@/components/ui'

export default async function AdminDisputesPage() {
  const disputes = await disputeService.listPending()

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Dispute approval queue</h1>
        <p className="page-subtitle">Approve issues a credit to the customer's account. Denied leaves the transaction intact.</p>
      </div>

      {disputes.length === 0 ? (
        <EmptyState title="Queue is clear" text="No pending disputes to review." />
      ) : (
        <div className="grid grid-2">
          {disputes.map((d) => (
            <div key={d.id} className="card card-body-lg">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <div className="font-semibold">{d.requester.name}</div>
                  <div className="text-xs text-muted">Filed {d.requestedAt.toLocaleDateString()}</div>
                </div>
                <StatusBadge status={d.status} size="sm" />
              </div>
              <div className="mb-3">
                <span className="badge badge-warning">{d.reason.replace(/_/g, ' ')}</span>
                <span className="font-bold ml-2" style={{ fontSize: '1.25rem' }}>${d.amount.toFixed(2)}</span>
              </div>
              <p className="text-sm text-secondary mb-3">{d.reasonDetail}</p>
              {d.evidence && (
                <div className="text-xs text-muted mb-4" style={{ padding: '0.5rem', background: 'var(--color-bg)', borderRadius: '0.5rem' }}>
                  <strong>Evidence:</strong> {d.evidence}
                </div>
              )}
              <div className="flex gap-2">
                <button className="btn btn-success flex-1">Approve</button>
                <button className="btn btn-danger flex-1">Deny</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  )
}
