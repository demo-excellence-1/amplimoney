import { NextRequest, NextResponse } from 'next/server'
import { requireRole } from '@/lib/auth'
import { disputeService } from '@/services/DisputeService'
import { UserRole, DisputeStatus } from '@/lib/enums'

export async function POST(request: NextRequest) {
  try {
    const admin = await requireRole(request.headers, UserRole.ADMIN)
    const body = await request.json()
    const decision = body.decision as 'APPROVE' | 'DENY'
    const status = decision === 'APPROVE' ? DisputeStatus.APPROVED : DisputeStatus.DENIED
    const result = await disputeService.decide(body.disputeId, admin.id, status, body.note)
    if (!result.success) return NextResponse.json({ error: result.error }, { status: 400 })
    return NextResponse.json({ ok: true })
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 })
  }
}
