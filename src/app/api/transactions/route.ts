import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { accountService } from '@/services/AccountService'

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth(request.headers)
    const txs = await accountService.recentTransactions(user.id, 50)
    return NextResponse.json({ transactions: txs })
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 401 })
  }
}
