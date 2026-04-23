import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { transferService } from '@/services/TransferService'
import { TransferRail } from '@/lib/enums'

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth(request.headers)
    const body = await request.json()
    const result = await transferService.createTransfer({
      fromAccountId: body.fromAccountId,
      toAccountId: body.toAccountId,
      externalPayeeId: body.externalPayeeId,
      amount: Number(body.amount),
      rail: body.rail as TransferRail,
      memo: body.memo,
    })
    if (!result.success) return NextResponse.json({ error: result.error }, { status: 400 })
    return NextResponse.json({ transfer: result.transfer })
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 })
  }
}
