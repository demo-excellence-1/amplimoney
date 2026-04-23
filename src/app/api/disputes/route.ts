import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { disputeService } from '@/services/DisputeService'

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth(request.headers)
    const body = await request.json()
    const result = await disputeService.file({
      transactionId: body.transactionId,
      requesterId: user.id,
      reason: body.reason,
      reasonDetail: body.reasonDetail,
      amount: Number(body.amount),
      evidence: body.evidence,
    })
    if (!result.success) return NextResponse.json({ error: result.error }, { status: 400 })
    return NextResponse.json({ disputeId: result.disputeId })
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 })
  }
}
