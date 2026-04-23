import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { depositService } from '@/services/DepositService'

export async function POST(request: NextRequest) {
  try {
    await requireAuth(request.headers)
    const body = await request.json()
    const result = await depositService.submit({
      accountId: body.accountId,
      amount: Number(body.amount),
      frontImageUrl: body.frontImageUrl,
      backImageUrl: body.backImageUrl,
    })
    if (!result.success) return NextResponse.json({ error: result.error }, { status: 400 })
    return NextResponse.json({ deposit: result.deposit })
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 })
  }
}
